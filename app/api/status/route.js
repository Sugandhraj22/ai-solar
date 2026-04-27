import { readDashboardSnapshot } from "../../../lib/firebase-rtdb";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const snapshot = await readDashboardSnapshot();

    return Response.json({
      status: snapshot.status,
      temperature: snapshot.temperature,
      lastSeen: snapshot.lastSeen,
    });
  } catch (error) {
    return Response.json(
      { status: "DISCONNECTED", temperature: null, lastSeen: null },
      { status: 200 }
    );
  }
}
