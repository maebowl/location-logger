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

## Scriptable Setup

[Scriptable](https://apps.apple.com/app/scriptable/id1405459188) is an iOS app that runs JavaScript automations and can access device location.

1. Install **Scriptable** from the App Store
2. Open Scriptable, tap **+** to create a new script
3. Copy the contents of [`scriptable/location-logger.js`](scriptable/location-logger.js) into the editor
4. Edit the `PERSON` constant at the top to your name
5. Tap **Run** (play button) to log your current location

### Running from Shortcuts

Scriptable scripts can be triggered from Apple Shortcuts, which allows scheduling:

1. In the **Shortcuts** app, create a new shortcut
2. Add a **Run Script** action (from the Scriptable section)
3. Select **location-logger** as the script
4. Use the **Automation** tab to schedule it (see [Running on a schedule](#running-on-a-schedule) above)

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
