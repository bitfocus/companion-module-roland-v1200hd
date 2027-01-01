# Roland V-1200HD

Controls the V-1200HD video switcher over TCP.

## Configuration

- **Address**: the IP address or hostname of the switcher.
- **Port**: 8023 by default.

If the switcher doesn't accept the connection, you can use its RS-232 port with a serial-to-network adapter instead. Enter the address and port of the adapter. Set the adapter to 9600 or 38400 bps to match the switcher, with 8 data bits, no parity and 1 stop bit. This needs firmware 1.20 or later.

## Actions

- Select the PGM and PST input of an M/E
- M/E transition: cut, auto mix or auto wipe
- Select a still memory
- Select a composition input, and turn a composition on or off
- Select an AUX input
- 4:4:4 process: select the HDMI output and composition source, and turn the composition on or off
- Start an output or HDMI output fade
- Recall a memory

Some commands only work in a matching M/E or 4:4:4 process mode. If the switcher refuses a command, the reason is shown in the log.
