import { INPUTS, MUTE } from './choices.js'

export const VARIABLES = {
	audio_meter: { name: 'Audio meter mode' },
	audio_input: { name: 'Audio input' },
	mute: { name: 'Mute (On or Off)' },
	solo: { name: 'Solo (Off, Left or Right)' },
	monitor_speaker_volume: { name: 'Speaker volume (0 to 255)' },
	monitor_headphone_volume: { name: 'Headphone volume (0 to 255)' },
}

const labelOf = (choices, id) => choices.find((choice) => choice.id === id)?.label ?? id

export const getVariableValues = (state) => ({
	audio_meter: state.meter,
	audio_input: labelOf(INPUTS, state.input),
	mute: labelOf(MUTE, state.mute),
	solo: state.solo,
	monitor_speaker_volume: state.speaker,
	monitor_headphone_volume: state.headphone,
})
