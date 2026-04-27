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

    if (snapshot.status !== "CONNECTED") {
      return Response.json({ status: "disconnected" }, { headers: noStoreHeaders });
    }

    return Response.json({
      status: "connected",
      ...snapshot.live,
    }, { headers: noStoreHeaders });
  } catch (error) {
    return Response.json(
      { status: "error", message: "Unable to read Firebase data" },
      { status: 500, headers: noStoreHeaders }
    );
  }
}
