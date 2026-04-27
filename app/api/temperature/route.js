import { readDashboardSnapshot } from "../../../lib/firebase-rtdb";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const snapshot = await readDashboardSnapshot();
    return Response.json({ temperature: snapshot.temperature });
  } catch (error) {
    return Response.json({ temperature: null }, { status: 200 });
  }
}
