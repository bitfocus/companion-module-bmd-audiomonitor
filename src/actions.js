import { MAX_VOLUME } from './audioMonitor.js'
import { INPUTS, METERS, MUTE, SOLO } from './choices.js'

const dropdown = (id, label, choices, defaultId = choices[0].id) => ({
	type: 'dropdown',
	id,
	label,
	default: defaultId,
	choices,
})
const volume = (id) => ({ type: 'number', id, label: 'Volume', default: 128, min: 0, max: MAX_VOLUME, range: true })
const change = {
	type: 'number',
	id: 'change',
	label: 'Change',
	description: 'Use a negative number to turn the volume down',
	default: 5,
	min: -MAX_VOLUME,
	max: MAX_VOLUME,
}

export function getActions(instance) {
	return {
		audio_meter: {
			name: 'Audio Meter Mode',
			options: [dropdown('audio_meter', 'Type', METERS)],
			callback: ({ options }) => instance.device?.setMeter(options.audio_meter),
		},
		audio_input: {
			name: 'Audio Input',
			options: [dropdown('audio_input', 'Input', INPUTS)],
			callback: ({ options }) => instance.device?.setInput(options.audio_input),
		},
		speaker: {
			name: 'Speaker Volume',
			options: [volume('speaker')],
			callback: ({ options }) => instance.device?.setVolume('speaker', options.speaker),
		},
		speaker_adjust: {
			name: 'Speaker Volume: Adjust',
			options: [change],
			callback: ({ options }) => instance.device?.adjustVolume('speaker', options.change),
		},
		headphone: {
			name: 'Headphone Volume',
			options: [volume('headphone')],
			callback: ({ options }) => instance.device?.setVolume('headphone', options.headphone),
		},
		headphone_adjust: {
			name: 'Headphone Volume: Adjust',
			options: [change],
			callback: ({ options }) => instance.device?.adjustVolume('headphone', options.change),
		},
		mute: {
			name: 'Mute',
			options: [dropdown('mute', 'Mute', MUTE, 'false')],
			callback: ({ options }) => instance.device?.setMute(options.mute),
		},
		solo: {
			name: 'Solo',
			options: [dropdown('solo', 'Solo', SOLO)],
			callback: ({ options }) => instance.device?.setSolo(options.solo),
		},
	}
}
