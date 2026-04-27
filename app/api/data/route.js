import { readDashboardSnapshot } from "../../../lib/firebase-rtdb";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const snapshot = await readDashboardSnapshot();

    if (snapshot.status !== "CONNECTED") {
      return Response.json({ status: "disconnected" });
    }

    return Response.json({
      status: "connected",
      ...snapshot.live,
    });
  } catch (error) {
    return Response.json(
      { status: "error", message: "Unable to read Firebase data" },
      { status: 500 }
    );
  }
}
