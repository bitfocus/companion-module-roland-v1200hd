// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the port was text
	(_context, { config }) => ({
		updatedConfig: typeof config?.port === 'string' ? { ...config, port: parseInt(config.port) || 8023 } : null,
		updatedActions: [],
		updatedFeedbacks: [],
	}),
]
