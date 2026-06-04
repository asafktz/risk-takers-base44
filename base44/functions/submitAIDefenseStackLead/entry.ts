import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { Resend } from 'npm:resend@4.0.0';

// Bump this when redeploying so deploy status can be polled via {"ping":true}.
const VERSION = 'resend-v2-domains';

// Where every signup notification goes.
const NOTIFY_EMAIL = 'asaf@linkedotter.com';

// Verified Resend sender used by the production sponsorship flow in this app.
const FROM = 'Risk Takers <noreply@risktakers.com>';

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

const ROLE_LABELS: Record<string, string> = {
    vendor: 'Vendor',
    security_team: 'Security team',
    partner: 'Partner'
};

// Context-aware confirmation copy keyed off how the person filled out the form.
function buildConfirmation(role: string, name: string) {
    const firstName = (name || '').trim().split(/\s+/)[0] || 'there';

    if (role === 'vendor') {
        return {
            subject: 'Your AI Defense Stack demo slot request',
            heading: `Thanks, ${firstName} — your vendor request is in`,
            intro:
                "You asked for a demo slot at Risk Takers: The AI Defense Stack. There are only 4-5 vendor slots, and each one maps to a specific category in the stack, so we review every applicant for fit before we follow up.",
            bullets: [
                'We\'ll look at your category relevance, stage, and what you\'d demo in 8-10 minutes.',
                'If there\'s a fit, you\'ll get the participation brief and the qualification questions next.',
                'Vendor participation is planned at $5,000 plus a 5% success fee on qualifying event-generated first-year net-new revenue, subject to final order-form approval.'
            ],
            closer: 'If you have a deck, a demo link, or a one-liner on your category role, just reply to this email and it\'ll reach the right person.'
        };
    }

    if (role === 'security_team') {
        return {
            subject: 'Your AI Defense Stack invite request',
            heading: `Thanks, ${firstName} — your invite request is in`,
            intro:
                "You asked for an invite to Risk Takers: The AI Defense Stack. This room is curated for security leaders and operators, so we keep it to a short, relevant list rather than a crowded vendor webinar.",
            bullets: [
                'We\'ll confirm role fit and category relevance, then send the invite path.',
                'You\'ll get the category shortlist as the vendor lineup is selected.',
                'No vendor spam — follow-up only happens with your opt-in.'
            ],
            closer: 'If there\'s a specific category you most want to see pressure-tested, reply and let us know — it helps us shape the room.'
        };
    }

    // partner
    return {
        subject: 'Your AI Defense Stack partner note',
        heading: `Thanks, ${firstName} — got your note`,
        intro:
            "You reached out about helping with Risk Takers: The AI Defense Stack. We're assembling vendors, judges, and invited security teams in parallel, and the right partners make the room better.",
        bullets: [
            'We\'ll review where your help fits best — judges, security-team intros, or amplification.',
            'Expect a direct, personal follow-up rather than a templated path.'
        ],
        closer: 'Reply with a sentence on how you\'d like to plug in and it\'ll get to the host directly.'
    };
}

function confirmationHtml(c: ReturnType<typeof buildConfirmation>) {
    const bullets = c.bullets
        .map(
            (b) =>
                `<li style="margin:0 0 10px 0;font-size:15px;line-height:1.6;color:#333333;">${b}</li>`
        )
        .join('');

    return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background-color:#F4F2ED;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background-color:#FFFFFF;">
    <div style="background-color:#1F1F1F;padding:36px 30px;text-align:center;">
      <div style="color:#FFFFFF;font-size:26px;font-weight:900;letter-spacing:-0.5px;text-transform:uppercase;">RISK TAKERS</div>
      <div style="color:#F1C40F;font-size:13px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin-top:6px;">The AI Defense Stack</div>
    </div>
    <div style="padding:36px 30px;color:#333333;line-height:1.6;">
      <h1 style="color:#111111;font-size:22px;font-weight:900;margin:0 0 18px 0;">${c.heading}</h1>
      <p style="margin:0 0 18px 0;font-size:16px;">${c.intro}</p>
      <ul style="margin:0 0 18px 0;padding-left:20px;">${bullets}</ul>
      <p style="margin:0 0 8px 0;font-size:15px;">${c.closer}</p>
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

        // Lightweight deploy probe: no side effects, reports version + verified Resend domains.
        if (body && body.ping === true) {
            let domains: unknown = null;
            try {
                domains = await resend.domains.list();
            } catch (e) {
                domains = `error: ${e?.message || e}`;
            }
            return Response.json({ ok: true, version: VERSION, domains });
        }

        const base44 = createClientFromRequest(req);
        const {
            name = '',
            email = '',
            company = '',
            title = '',
            linkedin = '',
            category = '',
            message = ''
        } = body;
        const role = body.role || 'vendor';

        if (!name || !email || !company) {
            return Response.json({ error: 'Missing required fields' }, { status: 400 });
        }
        if (!ROLE_LABELS[role]) {
            return Response.json({ error: 'Invalid role' }, { status: 400 });
        }

        // 1. Persist the lead (service role bypasses RLS).
        const lead = await base44.asServiceRole.entities.AIDefenseStackLead.create({
            name,
            email,
            company,
            title: title || '',
            linkedin: linkedin || '',
            role,
            category: category || '',
            message: message || '',
            status: 'new'
        });

        const notifications = { confirmation: 'pending', staff: 'pending' };

        // 2. Context-aware confirmation to the person who signed up.
        try {
            const c = buildConfirmation(role, name);
            const res = await resend.emails.send({
                from: FROM,
                to: email,
                subject: c.subject,
                html: confirmationHtml(c)
            });
            notifications.confirmation = res?.error ? `failed: ${res.error.message || JSON.stringify(res.error)}` : 'sent';
        } catch (confirmErr) {
            notifications.confirmation = `failed: ${confirmErr?.message || confirmErr}`;
            console.error('Confirmation email failed:', confirmErr);
        }

        // 3. Internal notification to staff for every signup.
        try {
            const res = await resend.emails.send({
                from: FROM,
                to: NOTIFY_EMAIL,
                subject: `AI Defense Stack signup: ${ROLE_LABELS[role]} — ${company}`,
                text: [
                    'New AI Defense Stack signup',
                    '',
                    `Path: ${ROLE_LABELS[role]} (${role})`,
                    `Name: ${name}`,
                    `Email: ${email}`,
                    `Company: ${company}`,
                    `Title: ${title || '(none)'}`,
                    `LinkedIn: ${linkedin || '(none)'}`,
                    `Category: ${category || '(none)'}`,
                    '',
                    'Message:',
                    message || '(none)'
                ].join('\n')
            });
            notifications.staff = res?.error ? `failed: ${res.error.message || JSON.stringify(res.error)}` : 'sent';
        } catch (notifyErr) {
            notifications.staff = `failed: ${notifyErr?.message || notifyErr}`;
            console.error('Staff notification failed:', notifyErr);
        }

        return Response.json({ success: true, version: VERSION, role, lead, notifications });
    } catch (error) {
        console.error('Error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});
