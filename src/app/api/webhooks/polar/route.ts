import { NextResponse } from "next/server";
import { verifyPolarWebhookSignature } from "@/lib/billing/polar";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { UserPlan } from "@/types/project";

interface PolarWebhookPayload {
  type?: string;
  data?: {
    id?: string;
    customer_id?: string;
    customer?: {
      id?: string;
      email?: string;
    };
    customer_email?: string;
    product_id?: string;
    product?: {
      id?: string;
      name?: string;
      is_recurring?: boolean;
    };
    metadata?: Record<string, string>;
  };
}

export async function POST(request: Request) {
  const secret = process.env.POLAR_WEBHOOK_SECRET?.trim() ?? "";
  const rawBody = await request.text();

  const webhookId = request.headers.get("webhook-id");
  const webhookTimestamp = request.headers.get("webhook-timestamp");
  const webhookSignature = request.headers.get("webhook-signature");

  if (!secret) {
    return NextResponse.json(
      { error: "POLAR_WEBHOOK_SECRET is not configured" },
      { status: 500 }
    );
  }

  const valid = verifyPolarWebhookSignature({
    rawBody,
    webhookId,
    webhookTimestamp,
    webhookSignature,
    secret,
  });

  if (!valid) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 403 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SECRET_KEY is not configured for webhook fulfillment" },
      { status: 500 }
    );
  }

  const payload = JSON.parse(rawBody) as PolarWebhookPayload;
  const eventType = payload.type ?? "unknown";
  const eventId = webhookId ?? `${eventType}:${payload.data?.id ?? Date.now()}`;

  // Idempotency guard
  const { error: dedupeError } = await admin
    .from("polar_webhook_events")
    .insert({ event_id: eventId, event_type: eventType });

  if (dedupeError?.code === "23505") {
    return NextResponse.json({ received: true, duplicate: true });
  }

  const data = payload.data;
  const userId = data?.metadata?.user_id;
  const customerEmail = data?.customer?.email || data?.customer_email;
  const customerId = data?.customer?.id || data?.customer_id || null;

  let nextPlan: UserPlan | null = null;

  if (eventType === "order.paid" || eventType === "order.created") {
    const isRecurring = data?.product?.is_recurring === true;
    nextPlan = isRecurring ? "pro" : "lifetime";
  } else if (
    eventType === "subscription.active" ||
    eventType === "subscription.created"
  ) {
    nextPlan = "pro";
  } else if (
    eventType === "subscription.revoked" ||
    eventType === "subscription.canceled"
  ) {
    nextPlan = "starter";
  }

  if (nextPlan && (userId || customerEmail)) {
    const query = admin.from("profiles").select("id, plan");
    const { data: existingProfile } = userId
      ? await query.eq("id", userId).maybeSingle()
      : await query.eq("email", customerEmail as string).maybeSingle();

    if (existingProfile) {
      // Never downgrade a Founding Lifetime customer if an old subscription cancels
      const finalPlan: UserPlan =
        existingProfile.plan === "lifetime" && nextPlan === "starter"
          ? "lifetime"
          : nextPlan;

      await admin
        .from("profiles")
        .update({
          plan: finalPlan,
          polar_customer_id: customerId,
          polar_subscription_id:
            eventType.startsWith("subscription.") ? data?.id ?? null : null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingProfile.id);
    }
  }

  return NextResponse.json({ received: true, eventType, planApplied: nextPlan });
}
