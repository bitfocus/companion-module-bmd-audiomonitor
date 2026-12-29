import { INPUTS, METERS, SOLO } from './choices.js'

const WHITE = 0xffffff
const BLACK = 0x000000
const GREEN = { bgcolor: 0x009900 }
const RED = { bgcolor: 0xcc0000 }

const button = (name, text, down, feedbacks = [], more = []) => ({
	type: 'simple',
	name,
	style: { text, size: 'auto', color: WHITE, bgcolor: BLACK },
	steps: [{ down, up: [] }, ...more.map((actions) => ({ down: actions, up: [] }))],
	feedbacks,
})

export function getPresets(label) {
	const presets = {}
	const sections = []
	const section = (id, name, entries) => {
		Object.assign(presets, entries)
		sections.push({ id, name, definitions: Object.keys(entries) })
	}
	const choices = (prefix, list, actionId, optionId, feedbackOption) =>
		Object.fromEntries(
			list.map(({ id, label: text }, i) => [
				`${prefix}_${i + 1}`,
				button(
					text,
					text,
					[{ actionId, options: { [optionId]: id } }],
					[{ feedbackId: actionId, options: { [feedbackOption]: id }, style: GREEN }],
				),
			]),
		)
	const volume = (title, actionId, variable) => ({
		[`${actionId}_up`]: button(`${title} up`, `${title}\\nUP\\n$(${label}:${variable})`, [
			{ actionId: `${actionId}_adjust`, options: { change: 5 } },
		]),
		[`${actionId}_down`]: button(`${title} down`, `${title}\\nDOWN\\n$(${label}:${variable})`, [
			{ actionId: `${actionId}_adjust`, options: { change: -5 } },
		]),
	})

	section('meters', 'Audio Meters', choices('meter', METERS, 'audio_meter', 'audio_meter', 'meter'))
	section('inputs', 'Audio Input', choices('input', INPUTS, 'audio_input', 'audio_input', 'input'))
	section('volume', 'Volume', {
		...volume('Speaker', 'speaker', 'monitor_speaker_volume'),
		...volume('Phones', 'headphone', 'monitor_headphone_volume'),
	})
	section('mute_solo', 'Mute and Solo', {
		mute: button(
			'Mute',
			'MUTE',
			[{ actionId: 'mute', options: { mute: 'true' } }],
			[{ feedbackId: 'mute', options: {}, style: RED }],
			[[{ actionId: 'mute', options: { mute: 'false' } }]],
		),
		...Object.fromEntries(
			SOLO.map(({ id }) => [
				`solo_${id.toLowerCase()}`,
				button(
					`Solo ${id}`,
					`SOLO\\n${id.toUpperCase()}`,
					[{ actionId: 'solo', options: { solo: id } }],
					[{ feedbackId: 'solo', options: { solo: id }, style: GREEN }],
				),
			]),
		),
	})
	return { structure: sections, presets }
}
