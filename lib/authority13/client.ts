const DEFAULT_AUTHORITY13_URL = "https://authority13.com";

type Authority13Payload = Record<string, unknown>;

export async function sendAuthority13Event(
  eventType: string,
  payload: Authority13Payload,
  agentId = "autobid"
) {
  const apiKey = process.env.AUTHORITY13_API_KEY;
  if (!apiKey) {
    console.warn(`[Authority13] AUTHORITY13_API_KEY missing; skipped ${eventType}`);
    return { ok: false, skipped: true };
  }

  const baseUrl = (process.env.AUTHORITY13_API_URL || DEFAULT_AUTHORITY13_URL).replace(/\/$/, "");

  try {
    const response = await fetch(`${baseUrl}/api/external/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ agentId, eventType, payload }),
      cache: "no-store",
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      console.error(`[Authority13] ${eventType} failed: ${response.status} ${text}`);
      return { ok: false, status: response.status };
    }

    return { ok: true };
  } catch (error) {
    console.error(`[Authority13] ${eventType} error`, error);
    return { ok: false };
  }
}
