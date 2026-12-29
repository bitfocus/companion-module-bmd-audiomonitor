import { MAX_VOLUME } from './audioMonitor.js'
import { INPUTS, METERS, SOLO } from './choices.js'

const GREEN = { bgcolor: 0x009900, color: 0xffffff }
const RED = { bgcolor: 0xcc0000, color: 0xffffff }

export function getFeedbacks(instance) {
	const matches = (name, property, label, choices, defaultStyle) => ({
		type: 'boolean',
		name,
		defaultStyle,
		options: [{ type: 'dropdown', id: property, label, default: choices[0].id, choices }],
		callback: ({ options }) => instance.device?.state[property] === options[property],
	})
	const volume = (name, output) => ({
		type: 'boolean',
		name,
		description: 'True when the volume is at or above this level',
		defaultStyle: GREEN,
		options: [{ type: 'number', id: 'volume', label: 'Volume', default: 128, min: 0, max: MAX_VOLUME, range: true }],
		callback: ({ options }) => instance.device?.state[output] >= options.volume,
	})
	return {
		audio_meter: matches('Audio Meter Mode', 'meter', 'Type', METERS, GREEN),
		audio_input: matches('Audio Input', 'input', 'Input', INPUTS, GREEN),
		mute: {
			type: 'boolean',
			name: 'Muted',
			defaultStyle: RED,
			options: [],
			callback: () => instance.device?.state.mute === 'true',
		},
		solo: matches('Solo', 'solo', 'Solo', SOLO, GREEN),
		speaker_volume: volume('Speaker Volume', 'speaker'),
		headphone_volume: volume('Headphone Volume', 'headphone'),
	}
}
