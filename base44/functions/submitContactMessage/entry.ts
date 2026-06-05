import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { Resend } from 'npm:resend@4.0.0';

// Bump this when redeploying so deploy status can be polled via {"ping":true}.
const VERSION = 'resend-v1-contact';

// Where every contact-form message is forwarded.
const NOTIFY_EMAIL = 'asaf@linkedotter.com';

// linkedotter.com is the verified Resend sending domain for this account.
// risktakers.com is NOT verified, so sending from it silently fails.
const FROM = 'Risk Takers <risktakers@linkedotter.com>';

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

function escapeHtml(s: string): string {
    return (s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function confirmationHtml(name: string, message: string): string {
    const firstName = (name || '').trim().split(/\s+/)[0] || 'there';
    return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background-color:#F4F2ED;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background-color:#FFFFFF;">
    <div style="background-color:#1F1F1F;padding:36px 30px;text-align:center;">
      <div style="color:#FFFFFF;font-size:26px;font-weight:900;letter-spacing:-0.5px;text-transform:uppercase;">RISK TAKERS</div>
    </div>
    <div style="padding:36px 30px;color:#333333;line-height:1.6;">
      <h1 style="color:#111111;font-size:22px;font-weight:900;margin:0 0 18px 0;">Thanks, ${escapeHtml(firstName)} — we got your message</h1>
      <p style="margin:0 0 18px 0;font-size:16px;">We've received your note and someone from the Risk Takers team will get back to you as soon as possible.</p>
      <div style="background-color:#F4F2ED;border-left:4px solid #1F1F1F;padding:16px 18px;margin:0 0 18px 0;">
        <p style="margin:0;font-size:14px;color:#555555;white-space:pre-wrap;">${escapeHtml(message)}</p>
      </div>
      <p style="margin:0 0 8px 0;font-size:15px;">If you need to add anything, just reply to this email.</p>
    </div>
    <div style="background-color:#E8E6E1;padding:26px 30px;text-align:center;color:#666666;font-size:13px;">
      <strong style="color:#111111;font-weight:900;">RISK TAKERS</strong><br/>
      Conversations at the edge of AI, cybersecurity, governance, and real-world risk.
    </div>
  </div>
</body>
</html>`;
}

Deno.serve(async (req) => {
    try {
        const body = await req.json();

        // Lightweight deploy probe: no side effects, just reports the live version.
        if (body && body.ping === true) {
            return Response.json({ ok: true, version: VERSION });
        }

        const base44 = createClientFromRequest(req);
        const { name = '', email = '', message = '' } = body;

        if (!name || !email || !message) {
            return Response.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // 1. Persist the message (service role bypasses RLS).
        const lead = await base44.asServiceRole.entities.ContactMessage.create({
            name,
            email,
            message,
            status: 'new'
        });

        const notifications = { confirmation: 'pending', staff: 'pending' };

        // 2. Confirmation to the person who reached out.
        try {
            const res = await resend.emails.send({
                from: FROM,
                to: email,
                subject: 'We got your message — Risk Takers',
                html: confirmationHtml(name, message)
            });
            notifications.confirmation = res?.error ? `failed: ${res.error.message || JSON.stringify(res.error)}` : 'sent';
        } catch (confirmErr) {
            notifications.confirmation = `failed: ${confirmErr?.message || confirmErr}`;
            console.error('Confirmation email failed:', confirmErr);
        }

        // 3. Internal notification to staff for every message.
        try {
            const res = await resend.emails.send({
                from: FROM,
                to: NOTIFY_EMAIL,
                replyTo: email,
                subject: `Contact form: ${name}`,
                text: [
                    'New contact-form message',
                    '',
                    `Name: ${name}`,
                    `Email: ${email}`,
                    '',
                    'Message:',
                    message
                ].join('\n')
            });
            notifications.staff = res?.error ? `failed: ${res.error.message || JSON.stringify(res.error)}` : 'sent';
        } catch (notifyErr) {
            notifications.staff = `failed: ${notifyErr?.message || notifyErr}`;
            console.error('Staff notification failed:', notifyErr);
        }

        return Response.json({ success: true, version: VERSION, lead, notifications });
    } catch (error) {
        console.error('Error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});
