const choices = (labels, first = 0) => labels.map((label, i) => ({ id: String(i + first), label }))
const numbers = (count) => Array.from({ length: count }, (_, i) => i + 1)
const numbered = (label, count, first = 0) =>
	choices(
		numbers(count).map((number) => `${label} ${number}`),
		first,
	)
const dropdown = (id, label, choices) => ({ type: 'dropdown', id, label, default: choices[0].id, choices })

const INPUTS = choices([
	...numbers(10).map((number) => `SDI ${number}`),
	...numbers(4).map((number) => `HDMI ${number}`),
	'STILL 1',
	'STILL 2',
	'EXP 1',
	'EXP 2',
	'RE-ENTRY',
	'SIG GEN',
	'NONE',
])
const TRANSITIONS = choices(['Cut', 'Auto Mix', 'Auto Wipe'])

const me = dropdown('me', 'ME', numbered('ME', 2, 1))
const input = dropdown('input', 'Input', INPUTS)
const composition = dropdown('composition', 'Composition', numbered('Composition', 4, 1))
const hdmi = dropdown('hdmi', 'HDMI', numbered('HDMI', 2, 1))
const cutMix = dropdown('type', 'Type', choices(['CUT', 'MIX']))
const onOff = dropdown('onoff', 'On/Off', choices(['OFF', 'ON']))

export function getActions(instance) {
	const action = (name, options, command) => ({
		name,
		options,
		callback: ({ options: values }) => instance.device?.send(command(values)),
	})

	return {
		me_select_pgm: action('ME PGM Output', [me, input], ({ me, input }) => `PM${me}:${input}`),
		me_select_pst: action('ME PST Output', [me, input], ({ me, input }) => `PT${me}:${input}`),
		me_transition: action(
			'ME Transition',
			[me, dropdown('type', 'Type', TRANSITIONS)],
			({ me, type }) => `PP${me}:${type}`,
		),
		still_select: action(
			'Still Memory Select',
			[
				dropdown('still', 'Still Bank', numbered('STILL', 2, 1)),
				dropdown('memory', 'Memory', numbered('Still Memory', 16)),
			],
			({ still, memory }) => `ST${still}:${memory}`,
		),
		composition_inputselect: action(
			'Composition Input Select',
			[composition, input],
			({ composition, input }) => `CS${composition}:${input}`,
		),
		composition_outputtransition: action(
			'Composition Output Transition',
			[composition, dropdown('transition', 'Transition', TRANSITIONS), onOff],
			({ composition, transition, onoff }) => `CP${composition}:${transition},${onoff}`,
		),
		aux_select: action(
			'Aux Input Select',
			[dropdown('aux', 'Aux', numbered('Aux', 2, 1)), input],
			({ aux, input }) => `AX${aux}:${input}`,
		),
		hdmi_output_select: action(
			'HDMI Output Selection',
			[hdmi, dropdown('xpt', 'XPT', numbered('XPT', 4)), cutMix],
			({ hdmi, xpt, type }) => `4X${hdmi}:${xpt},${type}`,
		),
		composition_source_select: action(
			'Composition Source Selection',
			[dropdown('source', 'Source', choices(['S1', 'S2', 'HDMI 3', 'HDMI 4']))],
			({ source }) => `4CS:${source}`,
		),
		composition_output: action('Composition Output', [cutMix, onOff], ({ type, onoff }) => `4CP:${type},${onoff}`),
		hdmi_output_fadestart: action('HDMI Output Fade Start', [hdmi, onOff], ({ hdmi, onoff }) => `4F${hdmi}:${onoff}`),
		output_fadestart: action(
			'Output Fade Start',
			[dropdown('bus', 'Bus', numbered('Bus', 6)), onOff],
			({ bus, onoff }) => `FDE:${bus},${onoff}`,
		),
		memory_recall: action(
			'Memory Recall',
			[dropdown('memory', 'Memory', numbered('Memory', 8))],
			({ memory }) => `MEM:${memory}`,
		),
	}
}
