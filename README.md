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

## Apple Shortcut Setup

1. Open the **Shortcuts** app and create a new shortcut
2. Add a **Get Current Location** action
3. Add a **Get Contents of URL** action and configure it:
   - **URL:** `https://location-logger.mabelwallin.com/ingest`
   - **Method:** POST
   - **Headers:** add `Content-Type` = `application/json`
   - **Request Body:** JSON with the following fields:
     | Key | Value |
     |---|---|
     | `person` | Your name (e.g. `mabel`) |
     | `lat` | Select the location variable from step 1, tap it, and pick **Latitude** |
     | `lon` | Select the location variable from step 1, tap it, and pick **Longitude** |

### Running on a schedule

1. Go to the **Automation** tab in Shortcuts
2. Tap **+** and choose **Time of Day**
3. Set your desired interval (e.g. every hour)
4. Select the shortcut you created above
5. Toggle off **Ask Before Running**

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
