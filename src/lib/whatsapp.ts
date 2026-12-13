import "server-only";

/**
 * Minimal WhatsApp Cloud API client (Meta Graph API).
 * Docs: https://developers.facebook.com/docs/whatsapp/cloud-api/guides/send-message-templates
 */
export async function sendWhatsAppTemplate(
  e164Phone: string,
  template: string,
  bodyParams: string[],
  opts: { otpButton?: string } = {},
): Promise<boolean> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId || !template) {
    console.warn("[WhatsApp] not configured, skipping", template);
    return false;
  }

  const components: unknown[] = [
    { type: "body", parameters: bodyParams.map((text) => ({ type: "text", text })) },
  ];
  if (opts.otpButton) {
    components.push({ type: "button", sub_type: "url", index: "0", parameters: [{ type: "text", text: opts.otpButton }] });
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: e164Phone.replace("+", ""),
        type: "template",
        template: { name: template, language: { code: process.env.WHATSAPP_TEMPLATE_LANG ?? "ar" }, components },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("[WhatsApp] send failed", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("[WhatsApp] error", e);
    return false;
  }
}
