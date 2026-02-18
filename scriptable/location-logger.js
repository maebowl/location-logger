// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-green; icon-glyph: map-marker-alt;

// --- Configuration ---
const PERSON = "mabel";
const ENDPOINT = "https://location-logger.mabelwallin.com/ingest";
// ---------------------

try {
  const location = await Location.current();

  const body = {
    person: PERSON,
    lat: location.latitude,
    lon: location.longitude,
    timestamp: new Date().toISOString(),
    accuracy: location.horizontalAccuracy,
  };

  const req = new Request(ENDPOINT);
  req.method = "POST";
  req.headers = { "Content-Type": "application/json" };
  req.body = JSON.stringify(body);

  const resp = await req.loadJSON();

  if (resp.ok) {
    const note = new Notification();
    note.title = "Location Logged";
    note.body = `${body.lat.toFixed(4)}, ${body.lon.toFixed(4)}`;
    note.schedule();
  } else {
    throw new Error(JSON.stringify(resp));
  }
} catch (err) {
  const note = new Notification();
  note.title = "Location Log Failed";
  note.body = String(err);
  note.schedule();
}

Script.complete();
