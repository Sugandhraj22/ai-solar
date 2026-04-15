# Firebase Realtime Backend

This project keeps the existing dashboard UI untouched and adds a Firebase-ready backend flow for ESP32 telemetry.

## Environment

```bash
cp .env.example .env.local
```

Set these values:

- `FIREBASE_DATABASE_URL`: your Firebase Realtime Database root URL
- `FIREBASE_DATABASE_SECRET`: database secret or REST auth token
- `FIREBASE_ROOT_PATH`: root node for this dashboard
- `SOLAR_PANEL_CAPACITY_W`: panel capacity used for efficiency rules

## Firebase Database Structure

The canonical sample structure is stored in:

- `firebase/database-structure.json`

Top-level nodes:

- `live`: latest sensor, tracker, alerts, AI, and system values
- `system`: current connection state and last seen heartbeat
- `tracker/latest`: latest LDR and servo information
- `alerts/latest`: latest overheat/fault status
- `ai/live`: calculated efficiency, health, and suggestions
- `history/today`
- `history/last7Days`
- `history/last30Days`

## Express Endpoints

### ESP32 heartbeat

```http
GET /api/ping
GET /api/ping?temperature=31.5
```

Updates:

- `lastSeen`
- connection status
- optional latest temperature

### ESP32 telemetry ingest

```http
GET /api/data?voltage=18.7&current=2.45&temperature=32.4&ldr1=412&ldr2=428&ldr3=407&ldr4=435&servo_horizontal=92&servo_vertical=47
```

or

```http
POST /api/data
Content-Type: application/json

{
  "voltage": 18.7,
  "current": 2.45,
  "temperature": 32.4,
  "ldr": [412, 428, 407, 435],
  "servo_horizontal": 92,
  "servo_vertical": 47
}
```

The backend will:

- compute `power = voltage * current` if omitted
- update in-memory live state
- mark the device as seen
- write live data to Firebase
- append time-series entries to `today`, `last7Days`, and `last30Days`
- generate alerts and AI suggestions

### Dashboard status

```http
GET /api/status
```

Response:

```json
{
  "status": "CONNECTED",
  "temperature": 32.4,
  "lastSeen": 1776247953000
}
```

### Dashboard live data

```http
GET /api/data
```

Connected response:

```json
{
  "status": "connected",
  "voltage": 18.7,
  "current": 2.45,
  "power": 45.82,
  "temperature": 32.4,
  "ldr": [412, 428, 407, 435],
  "servo_horizontal": 92,
  "servo_vertical": 47,
  "timestamp": "2026-04-15T10:12:33.000Z"
}
```

Disconnected response:

```json
{
  "status": "disconnected"
}
```

### Temperature-only fetch

```http
GET /api/temperature
```

## AI Rules

- `temperature > 50` => overheat alert
- `power / SOLAR_PANEL_CAPACITY_W * 100` => efficiency
- LDR imbalance => tracker alignment efficiency
- Suggestions are generated from alert and efficiency state

## Frontend Fetch Examples

### Poll through your existing backend

```js
async function loadStatus() {
  const response = await fetch(`/api/status?nocache=${Date.now()}`, {
    cache: "no-store",
  });

  return response.json();
}

async function loadLiveData() {
  const response = await fetch("/api/data", {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  return response.json();
}
```

### Direct Firebase realtime listener example

```js
import { initializeApp } from "firebase/app";
import { getDatabase, onValue, ref } from "firebase/database";

const app = initializeApp({
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT",
});

const db = getDatabase(app);

onValue(ref(db, "solarMonitoring/live"), (snapshot) => {
  const live = snapshot.val();
  console.log("Realtime live node:", live);
});
```

## ESP32 Example

```cpp
HTTPClient http;
String url = "http://192.168.172.204:3000/api/data?voltage=18.7&current=2.45&temperature=32.4";
http.begin(url);
int code = http.GET();
http.end();
```
