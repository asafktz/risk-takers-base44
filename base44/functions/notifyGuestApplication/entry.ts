import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { data } = await req.json();

    const app = data;
    const name = app.full_name || 'Unknown';
    const email = app.email || 'N/A';
    const linkedin = app.linkedin_url || 'N/A';
    const title = app.title || 'N/A';
    const pitch = app.topic_pitch || 'No pitch provided';

    // Get all admin users to notify
    const users = await base44.asServiceRole.entities.User.list();
    const admins = users.filter(u => u.role === 'admin');

    for (const admin of admins) {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: admin.email,
        subject: `New Guest Application: ${name}`,
        body: `
A new guest application has been submitted for Risk Takers.

Name: ${name}
Email: ${email}
LinkedIn: ${linkedin}
Title: ${title}

Topic Pitch:
${pitch}

Review it in the admin dashboard.
        `.trim()
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});