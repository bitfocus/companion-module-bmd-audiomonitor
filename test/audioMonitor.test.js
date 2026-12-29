import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { setTimeout as sleep } from 'node:timers/promises'
import { AudioMonitor } from '../src/audioMonitor.js'

test('reads the state and steps the volume from it', async (t) => {
	let received = ''
	const server = net.createServer((socket) => {
		socket.on('error', () => {})
		socket.on('data', (data) => (received += data.toString()))
		socket.write('AUDIO INPUT:\nRouting: Speaker Stereo RCA Stereo\n\nAUDIO OUTPUT:\nGain: Speaker Ster')
		socket.write('eo 250\nGain: Headphone Stereo 3\nMute: false\nSolo: Off\n\n')
	})
	server.listen(0, '127.0.0.1')
	await once(server, 'listening')

	const logs = []
	const loaded = Promise.withResolvers()
	const monitor = new AudioMonitor(
		{ host: '127.0.0.1', port: server.address().port },
		{
			onStatus: () => {},
			onLog: (level, message) => level === 'warn' && logs.push(message),
			onState: () => monitor.state.solo && loaded.resolve(),
		},
	)
	t.after(() => {
		monitor.destroy()
		server.close()
	})
	monitor.adjustVolume('speaker', 5)
	assert.equal(logs.length, 1)

	await loaded.promise
	assert.deepEqual(monitor.state, {
		input: 'Speaker Stereo RCA Stereo',
		speaker: 250,
		headphone: 3,
		mute: 'false',
		solo: 'Off',
	})
	monitor.adjustVolume('speaker', 10)
	monitor.adjustVolume('headphone', -2)
	assert.equal(monitor.state.speaker, 255)

	const expected = 'AUDIO OUTPUT:\nGain: Speaker Stereo 255\n\nAUDIO OUTPUT:\nGain: Headphone Stereo 1\n\n'
	while (received.length < expected.length) await sleep(5)
	assert.equal(received, expected)
})
