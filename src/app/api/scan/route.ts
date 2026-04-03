import { buildWalletScanReport } from "@/lib/arbiscout-scan";

const walletAddressPattern = /^0x[a-fA-F0-9]{40}$/;

export async function POST(request: Request) {
  let payload: { address?: unknown; focus?: unknown };

  try {
    payload = (await request.json()) as { address?: unknown; focus?: unknown };
  } catch {
    return Response.json(
      { error: "Scan request body must be valid JSON." },
      { status: 400 },
    );
  }

  const address =
    typeof payload.address === "string" ? payload.address.trim() : "";
  const focus = typeof payload.focus === "string" ? payload.focus : "";

  if (!walletAddressPattern.test(address)) {
    return Response.json(
      { error: "Enter a valid wallet address before launching the scan." },
      { status: 400 },
    );
  }

  try {
    const report = await buildWalletScanReport(address, focus);
    return Response.json(report);
  } catch {
    return Response.json(
      {
        error:
          "ArbiScout could not complete the live wallet fetch. Try the same address again in a moment.",
      },
      { status: 502 },
    );
  }
}
