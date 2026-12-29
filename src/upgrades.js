import { DEFAULT_PORT } from './config.js'

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the port was text
	(_context, { config }) => {
		if (typeof config?.port !== 'string') return { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		config.port = Number(config.port) || DEFAULT_PORT
		return { updatedConfig: config, updatedActions: [], updatedFeedbacks: [] }
	},
]
