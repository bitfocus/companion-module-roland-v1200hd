export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the switcher',
			width: 6,
			default: '192.168.0.1',
			minLength: 1,
		},
		{ type: 'number', id: 'port', label: 'Port', width: 6, default: 8023, min: 1, max: 65535 },
	]
}
