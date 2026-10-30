// Envoi FCM HTTP v1 via la passerelle (identifiants Firebase côté serveur uniquement).
const GATEWAY = "https://connector-gateway.lovable.dev/firebase_messaging/v1/projects/_/messages:send";

export async function sendPushToAdmins(sb: any, title: string, body: string, data: Record<string, string> = {}) {
  const lovKey = process.env["LOVABLE_API_KEY"];
  const fcmKey = process.env["FIREBASE_MESSAGING_API_KEY"];
  if (!lovKey || !fcmKey) return { sent: 0, failed: 0, errors: ["Firebase non configuré sur le serveur"], devices: 0 };
  const { data: toks } = await sb.from("device_tokens").select("token");
  const errors: string[] = [];
  let sent = 0;
  await Promise.all((toks ?? []).map(async (t: any) => {
    const r = await fetch(GATEWAY, {
      method: "POST",
      headers: { Authorization: `Bearer ${lovKey}`, "X-Connection-Api-Key": fcmKey, "Content-Type": "application/json" },
      body: JSON.stringify({ message: {
        token: t.token,
        notification: { title, body },
        data,
        android: { priority: "high", notification: { channel_id: "orders", sound: "default", default_vibrate_timings: true } },
      } }),
    });
    if (r.ok) { sent++; return; }
    const txt = await r.text();
    console.error(`FCM [${r.status}]: ${txt}`);
    errors.push(`[${r.status}] ${txt.slice(0, 200)}`);
    if (r.status === 404 || txt.includes("UNREGISTERED") || txt.includes("registration token")) await sb.from("device_tokens").delete().eq("token", t.token);
  }));
  return { sent, failed: errors.length, errors, devices: (toks ?? []).length };
}
