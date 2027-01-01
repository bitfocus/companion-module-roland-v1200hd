import { InstanceStatus, TCPHelper } from '@companion-module/base'

const DEFAULT_PORT = 8023
const STX = '\x02'
// Only a fallback, so that a missing answer hardly delays the next command
const ANSWER_TIMEOUT = 200
const ERRORS = {
	0: 'syntax error',
	2: 'busy',
	5: 'out of range',
	6: 'not available with the current settings',
}

/** Protocol: V-1200HDR / V-1200HD RCS remote control guide, "RS-232 command reference" */
export class Switcher {
	#tcp
	#events
	#received = ''
	#queue = []
	#current
	#timer

	/**
	 * @param {{ host: string, port?: number }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host, port }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the switcher')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, port || DEFAULT_PORT)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => {
			this.#reset()
			events.onStatus(InstanceStatus.ConnectionFailure, err.message)
		})
		this.#tcp.on('end', () => this.#reset())
		this.#tcp.on('connect', () => this.#reset())
		this.#tcp.on('data', (data) => this.#receive(data.toString('latin1')))
	}

	destroy() {
		this.#reset()
		this.#tcp?.destroy()
	}

	/** The switcher wants each command answered before the next one is sent */
	send(command) {
		if (!this.#tcp?.isConnected) {
			this.#events.onLog('warn', `Not connected, so this was not sent: ${command}`)
			return
		}
		this.#queue.push(command)
		if (!this.#current) this.#sendNext()
	}

	#sendNext() {
		clearTimeout(this.#timer)
		this.#current = this.#queue.shift()
		if (!this.#current) return
		this.#timer = setTimeout(() => this.#sendNext(), ANSWER_TIMEOUT)
		this.#tcp
			.sendAsync(`${STX}${this.#current};`)
			.catch((err) => this.#events.onLog('warn', `Sending failed: ${err.message}`))
	}

	#receive(text) {
		const answers = (this.#received + text).split(';')
		this.#received = answers.pop()
		for (const answer of answers) {
			const error = answer.match(/ERR:(\d)/)?.[1]
			if (error) {
				const reason = ERRORS[error] ?? `error ${error}`
				this.#events.onLog('warn', `The switcher refused ${this.#current ?? 'a command'}: ${reason}`)
			}
			if (this.#current && (error || /ACK$/.test(answer))) this.#sendNext()
		}
	}

	#reset() {
		clearTimeout(this.#timer)
		this.#current = undefined
		this.#queue = []
		this.#received = ''
	}
}
