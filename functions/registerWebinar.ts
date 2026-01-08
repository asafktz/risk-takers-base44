import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const WEBHOOK_URL = 'https://primary-production-26808.up.railway.app/webhook-test/bcea0fb7-0c87-4a15-82d7-3dbc57ce16d2';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { name, email } = await req.json();

    if (!name || !email) {
      return Response.json({ error: 'Name and email are required' }, { status: 400 });
    }

    const params = new URLSearchParams({ name, email });
    const response = await fetch(`${WEBHOOK_URL}?${params.toString()}`, {
      method: 'GET'
    });

    if (!response.ok) {
      throw new Error(`Webhook returned status: ${response.status}`);
    }

    const data = await response.json();
    return Response.json(data);
  } catch (error) {
    console.error('Registration error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});