import { InstanceBase, InstanceStatus } from '@companion-module/base'
import { getActions } from './actions.js'
import { AudioMonitor } from './audioMonitor.js'
import { DEFAULT_PORT, getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'
import { getVariableValues, VARIABLES } from './variables.js'

export { UpgradeScripts }

export default class AudioMonitorInstance extends InstanceBase {
	/** @type {AudioMonitor | undefined} */
	device

	async init(config) {
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		this.setVariableDefinitions(VARIABLES)
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		// The label is part of the variables in the presets
		const { structure, presets } = getPresets(this.label)
		this.setPresetDefinitions(structure, presets)

		this.updateStatus(InstanceStatus.Connecting)
		this.device = new AudioMonitor(
			{ host: config.host, port: config.port || DEFAULT_PORT },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onState: () => {
					this.setVariableValues(getVariableValues(this.device.state))
					this.checkAllFeedbacks()
				},
			},
		)
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
