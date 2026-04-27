import { readDashboardSnapshot } from "../../../lib/firebase-rtdb";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const noStoreHeaders = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

export async function GET() {
  try {
    const snapshot = await readDashboardSnapshot();

    return Response.json({
      status: snapshot.status,
      temperature: snapshot.temperature,
      lastSeen: snapshot.lastSeen,
    }, { headers: noStoreHeaders });
  } catch (error) {
    return Response.json(
      { status: "DISCONNECTED", temperature: null, lastSeen: null },
      { status: 200, headers: noStoreHeaders }
    );
  }
}
