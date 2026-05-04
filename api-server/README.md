# Resort Map API Server

This is the backend REST API for the Resort Map booking app.

## Features

- Serves the resort map and cabana availability (`GET /map`)
- Handles cabana bookings with guest validation (`POST /book`)
- Reads map and guest data from files (CLI args: `--map`, `--bookings`)
- Keeps bookings in memory (no persistent storage)
- CORS enabled for local frontend

## Usage

```
npm install
npx ts-node src/server.ts --map ../public/map.ascii --bookings ../bookings.json
```

Or build and run with Node.js:

```
npx tsc
node dist/server.js --map ../public/map.ascii --bookings ../bookings.json
```

- By default, runs on port 4000. Use `--port <number>` to override.

## Endpoints

- `GET /map` — returns map grid and cabana availability
- `POST /book` — books a cabana (body: `{ row, col, room, guestName }`)

## Development

- Written in TypeScript
- Requires Node.js 18+
