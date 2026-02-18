# location-logger

A Cloudflare Worker that receives location data from Apple Shortcuts and stores it in a D1 database.

## Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/ingest` | POST | Store a location entry |
| `/export.csv` | GET | Download all entries as CSV (requires token) |
| `/health` | GET | Health check |

### POST `/ingest`

```json
{
  "person": "mabel",
  "timestamp": "2026-02-18T12:00:00Z",
  "lat": 59.3293,
  "lon": 18.0686,
  "accuracy": 10.0
}
```

- `person`, `lat`, `lon` are required
- `timestamp` defaults to now if omitted
- `accuracy` is optional

### GET `/export.csv?token=YOUR_TOKEN`

Returns a CSV download of all stored locations.

## Setup

```sh
npm install
wrangler d1 execute locations-db --remote --file=schema.sql
wrangler secret put EXPORT_TOKEN
npm run deploy
```

## Development

```sh
npm run dev
```
