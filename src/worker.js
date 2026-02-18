export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "content-type",
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });

    if (req.method === "POST" && url.pathname === "/ingest") {
      let body; try { body = await req.json(); } catch { return new Response("Bad JSON", { status: 400 }); }
      const person = String(body.person ?? "").trim();
      const ts = String(body.timestamp ?? new Date().toISOString());
      const lat = Number(body.lat);
      const lon = Number(body.lon);
      const accuracy = body.accuracy == null ? null : Number(body.accuracy);
      const ua = req.headers.get("user-agent") ?? "";
      const ip = req.headers.get("CF-Connecting-IP") ?? "";

      if (!person || !Number.isFinite(lat) || !Number.isFinite(lon)) {
        return new Response("Missing person/lat/lon", { status: 400, headers: cors });
      }
      await env.LOC_DB
        .prepare(`INSERT INTO locations (person, timestamp, lat, lon, accuracy, user_agent, ip)
                  VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`)
        .bind(person, ts, lat, lon, accuracy, ua, ip)
        .run();

      return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json", ...cors } });
    }

    if (req.method === "GET" && url.pathname === "/export.csv") {
      if (url.searchParams.get("token") !== env.EXPORT_TOKEN) {
        return new Response("Unauthorized", { status: 401, headers: cors });
      }
      const rows = await env.LOC_DB.prepare(
        `SELECT id, person, timestamp, lat, lon, accuracy, ip
         FROM locations ORDER BY timestamp DESC`
      ).all();

      const header = "id,person,timestamp,lat,lon,accuracy,ip\n";
      const csv = header + rows.results.map(r =>
        [r.id, r.person, r.timestamp, r.lat, r.lon, r.accuracy ?? "", r.ip ?? ""]
          .map(v => String(v).replace(/"/g,'""'))
          .map(v => /[",\n]/.test(v) ? `"${v}"` : v)
          .join(",")
      ).join("\n");

      return new Response(csv, {
        headers: {
          "content-type": "text/csv; charset=utf-8",
          "content-disposition": "attachment; filename=locations.csv",
          ...cors,
        }
      });
    }

    if (req.method === "GET" && url.pathname === "/health") return new Response("ok");
    return new Response("Not found", { status: 404 });
  }
}
