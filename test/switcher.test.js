import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { Switcher } from '../src/switcher.js'
import { UpgradeScripts } from '../src/upgrades.js'

async function connect(t) {
	const server = net.createServer().listen(0, '127.0.0.1')
	await once(server, 'listening')
	const connected = Promise.withResolvers()
	const logs = []
	const device = new Switcher(
		{ host: '127.0.0.1', port: server.address().port },
		{
			onStatus: (status) => status === 'ok' && connected.resolve(),
			onLog: (level, message) => logs.push(`${level}: ${message}`),
		},
	)
	const [socket] = await once(server, 'connection')
	t.after(() => {
		device.destroy()
		socket.destroy()
		server.close()
	})
	await connected.promise
	const received = async () => (await once(socket, 'data')).toString()
	return { device, socket, received, logs }
}

test('waits for each answer before sending the next command', async (t) => {
	const { device, socket, received, logs } = await connect(t)
	t.mock.timers.enable({ apis: ['setTimeout'] })
	device.send('PM1:3')
	device.send('MEM:7')
	device.send('PP1:0')
	assert.equal(await received(), '\x02PM1:3;')
	socket.write('\x11\x02AC')
	socket.write('K;')
	assert.equal(await received(), '\x02MEM:7;')
	socket.write('\x02ERR:6;')
	assert.equal(await received(), '\x02PP1:0;')
	assert.deepEqual(logs, ['warn: The switcher refused MEM:7: not available with the current settings'])
})

test('continues without an answer', async (t) => {
	const { device, received } = await connect(t)
	device.send('PM1:3')
	assert.equal(await received(), '\x02PM1:3;')
	device.send('MEM:7')
	assert.equal(await received(), '\x02MEM:7;')
})

test('the port becomes a number', () => {
	const upgrade = (config) => UpgradeScripts[0]({}, { config, actions: [], feedbacks: [] }).updatedConfig
	assert.deepEqual(upgrade({ host: 'a', port: '4001' }), { host: 'a', port: 4001 })
	assert.equal(upgrade({ host: 'a', port: 4001 }), null)
	assert.equal(upgrade(null), null)
})
