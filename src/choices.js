const sameLabel = (id) => ({ id, label: id })
const input = (id, label = id) => ({ id: `Speaker Stereo ${id}`, label })

export const METERS = [
	'VU (-20dBFS Ref)',
	'VU (-18dBFS Ref)',
	'PPM EBU (-20dBFS Ref)',
	'PPM EBU (-18dBFS Ref)',
	'PPM BBC (-20dBFS Ref)',
	'PPM BBC (-18dBFS Ref)',
	'Loudness (EBU +9 scale)',
	'Loudness (EBU +18 scale)',
].map(sameLabel)

export const INPUTS = [
	...['1-2', '3-4', '5-6', '7-8', '9-10', '11-12', '13-14', '15-16'].map((pair) => input(`SDI Stereo ${pair}`)),
	input('XLR AES/EBU Stereo 1-2', 'XLR AES/EBU Stereo'),
	input('XLR Analog Stereo', 'XLR Analogue Stereo'),
	input('RCA Stereo'),
]

export const MUTE = [
	{ id: 'true', label: 'On' },
	{ id: 'false', label: 'Off' },
]

export const SOLO = ['Off', 'Left', 'Right'].map(sameLabel)
