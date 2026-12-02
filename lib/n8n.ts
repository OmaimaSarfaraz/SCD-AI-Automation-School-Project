export async function sendToN8n(
  data: Record<string, unknown>
) {
  const webhookUrl = process.env.N8N_SCHOOL_EVENTS_WEBHOOK_URL;

  if (!webhookUrl) {
    throw new Error(
      "N8N_SCHOOL_EVENTS_WEBHOOK_URL is not configured."
    );
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `n8n webhook failed with status ${response.status}: ${errorText}`
    );
  }

  return response.json();
}