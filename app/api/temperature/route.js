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
    return Response.json({ temperature: snapshot.temperature }, { headers: noStoreHeaders });
  } catch (error) {
    return Response.json({ temperature: null }, { status: 200, headers: noStoreHeaders });
  }
}
