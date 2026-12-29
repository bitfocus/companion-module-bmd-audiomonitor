import { InstanceStatus, TCPHelper } from '@companion-module/base'

export const MAX_VOLUME = 255

const PROPERTIES = { 'Meter Mode': 'meter', Routing: 'input', Mute: 'mute', Solo: 'solo' }
const GAINS = { 'Speaker Stereo': 'speaker', 'Headphone Stereo': 'headphone' }

/** @returns state changes in the lines of one block */
export function parseLines(lines) {
	const changes = {}
	for (const line of lines) {
		const [, name, value] = /^\s*([^:]+?)\s*:\s*(.*?)\s*$/.exec(line) ?? []
		if (name === 'Gain') {
			const [, output, volume] = /^(.+) (\d+)$/.exec(value) ?? []
			if (GAINS[output]) changes[GAINS[output]] = Number(volume)
		} else if (PROPERTIES[name]) {
			changes[PROPERTIES[name]] = value
		}
	}
	return changes
}

/** Uses blocks of text like Blackmagic's Videohub protocol: a title, lines, and an empty line */
export class AudioMonitor {
	/** @type {{ meter?: string, input?: string, mute?: string, solo?: string, speaker?: number, headphone?: number }} */
	state = {}

	#tcp
	#events
	#buffer = ''

	/**
	 * @param {{ host: string, port: number }} options
	 * @param {{ onStatus: Function, onLog: Function, onState: Function }} events
	 */
	constructor({ host, port }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the Audio Monitor')
			return
		}
		this.#tcp = new TCPHelper(host, port)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => events.onStatus(InstanceStatus.ConnectionFailure, err.message))
		this.#tcp.on('connect', () => (this.#buffer = ''))
		this.#tcp.on('data', (data) => this.#receive(data.toString()))
	}

	destroy() {
		this.#tcp?.destroy()
	}

	setMeter(meter) {
		this.#send('AUDIO METER', `Meter Mode: ${meter}`)
	}

	setInput(input) {
		this.#send('AUDIO INPUT', `Routing: ${input}`)
	}

	setMute(mute) {
		this.#send('AUDIO OUTPUT', `Mute: ${mute}`)
	}

	setSolo(solo) {
		this.#send('AUDIO OUTPUT', `Solo: ${solo}`)
	}

	/** @param {'speaker' | 'headphone'} output */
	setVolume(output, volume) {
		const name = output === 'speaker' ? 'Speaker' : 'Headphone'
		const limited = Math.min(MAX_VOLUME, Math.max(0, Math.round(volume)))
		this.#send('AUDIO OUTPUT', `Gain: ${name} Stereo ${limited}`)
	}

	adjustVolume(output, change) {
		const volume = this.state[output]
		if (volume === undefined) {
			this.#events.onLog('warn', `The ${output} volume is not known yet, so it was not changed`)
			return
		}
		this.setVolume(output, volume + change)
	}

	#send(title, line) {
		if (!this.#tcp?.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		this.#tcp
			.sendAsync(`${title}:\n${line}\n\n`)
			.catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
		// The device confirms with ACK but doesn't repeat the new value
		this.#update(parseLines([line]))
	}

	#receive(text) {
		this.#buffer += text.replaceAll('\r', '')
		const blocks = this.#buffer.split('\n\n')
		this.#buffer = blocks.pop()
		for (const block of blocks) {
			this.#events.onLog('debug', `Received: ${block}`)
			if (/^\s*(NAK|Error)/i.test(block)) this.#events.onLog('warn', 'The device refused a command')
			this.#update(parseLines(block.split('\n')))
		}
	}

	#update(changes) {
		if (Object.keys(changes).length === 0) return
		Object.assign(this.state, changes)
		this.#events.onState()
	}
}
