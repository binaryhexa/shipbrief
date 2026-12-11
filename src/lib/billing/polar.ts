import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Verifies Polar.sh Standard Webhooks signature (`webhook-id`, `webhook-timestamp`, `webhook-signature`).
 */
export function verifyPolarWebhookSignature(params: {
  rawBody: string;
  webhookId: string | null;
  webhookTimestamp: string | null;
  webhookSignature: string | null;
  secret: string;
}): boolean {
  const { rawBody, webhookId, webhookTimestamp, webhookSignature, secret } = params;
  if (!webhookId || !webhookTimestamp || !webhookSignature || !secret) {
    return false;
  }

  // Reject stale replay timestamps older than 5 minutes
  const tsSeconds = Number(webhookTimestamp);
  if (!Number.isFinite(tsSeconds)) return false;
  if (Math.abs(Math.floor(Date.now() / 1000) - tsSeconds) > 300) {
    return false;
  }

  const secretRaw = secret.startsWith("polar_whs_")
    ? secret.slice("polar_whs_".length)
    : secret.startsWith("whsec_")
      ? secret.slice("whsec_".length)
      : secret;

  const keyBytes = Buffer.from(secretRaw, "base64");
  const signedContent = `${webhookId}.${webhookTimestamp}.${rawBody}`;
  const expected = createHmac("sha256", keyBytes)
    .update(signedContent)
    .digest("base64");

  const candidates = webhookSignature
    .split(" ")
    .map((part) => part.trim())
    .filter((part) => part.startsWith("v1,"))
    .map((part) => part.slice(3));

  for (const sig of candidates) {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length === b.length && timingSafeEqual(a, b)) {
      return true;
    }
  }

  return false;
}

export function buildPolarCheckoutUrl(
  baseUrl: string | undefined,
  email?: string,
  userId?: string
): string | null {
  if (!baseUrl) return null;
  try {
    const url = new URL(baseUrl);
    if (email) url.searchParams.set("customer_email", email);
    if (userId) url.searchParams.set("metadata[user_id]", userId);
    return url.toString();
  } catch {
    return null;
  }
}
