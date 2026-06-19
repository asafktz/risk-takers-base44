import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { Resend } from 'npm:resend@4.0.0';

// Bump this when redeploying so deploy status can be polled via {"ping":true}.
const VERSION = 'resend-v7-series';

// Where every signup notification goes.
const NOTIFY_EMAIL = 'asaf@linkedotter.com';

// linkedotter.com is the verified Resend sending domain for this account.
const FROM = 'Risk Takers <risktakers@linkedotter.com>';

// Event date/time — keep in sync with src/lib/event.js (date may change).
const EVENT = {
    dateLabel: 'Tuesday, September 1, 2026',
    timeLine: '1:00 PM New York (ET) · 10:00 AM Los Angeles (PT) · 8:00 PM Israel'
};

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

const ROLE_LABELS: Record<string, string> = {
    vendor: 'Vendor',
    security_team: 'Security team',
    partner: 'Partner'
};

// Free / personal email providers we don't accept — we want work emails.
// Keep in sync with src/lib/email.js.
const FREE_EMAIL_DOMAINS = new Set([
    'gmail.com', 'googlemail.com',
    'yahoo.com', 'yahoo.co.uk', 'yahoo.fr', 'yahoo.de', 'ymail.com', 'rocketmail.com',
    'hotmail.com', 'hotmail.co.uk', 'hotmail.fr', 'outlook.com', 'outlook.fr', 'live.com', 'msn.com',
    'icloud.com', 'me.com', 'mac.com',
    'aol.com', 'aim.com',
    'proton.me', 'protonmail.com', 'pm.me',
    'gmx.com', 'gmx.net', 'gmx.de', 'mail.com', 'email.com', 'inbox.com',
    'zoho.com', 'yandex.com', 'yandex.ru', 'fastmail.com', 'hey.com', 'hushmail.com',
    'qq.com', '163.com', '126.com', 'sina.com', 'naver.com',
    'gmx.at', 'web.de', 't-online.de', 'libero.it', 'orange.fr', 'wanadoo.fr', 'free.fr',
]);

function extractEmailDomain(email: string): string {
    if (!email) return '';
    const at = email.lastIndexOf('@');
    if (at === -1) return '';
    return email.slice(at + 1).trim().toLowerCase();
}

function isBusinessEmail(email: string): boolean {
    const domain = extractEmailDomain(email);
    if (!domain || !domain.includes('.')) return false;
    return !FREE_EMAIL_DOMAINS.has(domain);
}

// Context-aware confirmation copy keyed off how the person filled out the form.
function buildConfirmation(role: string, name: string) {
    const firstName = (name || '').trim().split(/\s+/)[0] || 'there';

    if (role === 'vendor') {
        return {
            subject: 'Your AI Defense Stack application is in',
            heading: `Thanks, ${firstName} — your application is in`,
            intro:
                'You asked about demoing on Risk Takers: The AI Defense Stack. Each show puts exactly one emerging vendor on stage opposite one senior CISO, so slots are limited and we review every applicant for fit.',
            bullets: [
                'We’ll look at your category, stage, and what you’d demo live in 8–10 minutes.',
                'If there’s a fit, you’ll hear from us with next steps and the participation brief.',
                'Vendor participation is by application — reach out and we’ll walk you through how a slot works.'
            ],
            closer: 'If you have a demo link or a one-liner on what’s genuinely new, just reply and it’ll reach the right person.'
        };
    }

    if (role === 'security_team') {
        return {
            subject: 'Your AI Defense Stack invite request',
            heading: `Thanks, ${firstName} — your invite request is in`,
            intro:
                'You asked for an invite to Risk Takers: The AI Defense Stack. It’s a recurring show — every two weeks, one emerging vendor demos a new product and one senior CISO pressure-tests it live. We curate the audience for security leaders and operators, so we keep it to a short, relevant list rather than a crowded vendor webinar.',
            bullets: [
                'A front-row seat to one new tool per show, stress-tested before you ever take a sales call — no slide marathons, no panel hedging.',
                'A senior CISO asking the questions you’d ask — what’s real, what’s missing, what’s worth a meeting.',
                'An opt-in line to the vendor afterward, only if you want it. No follow-up you didn’t ask for.'
            ],
            closer: 'We’ll confirm your spot for the launch show on September 1, 2026, and keep you on the list for the ones that fit. See you in the audience.'
        };
    }

    // partner
    return {
        subject: 'Your AI Defense Stack partner note',
        heading: `Thanks, ${firstName} — got your note`,
        intro:
            'Appreciate you reaching out about Risk Takers: The AI Defense Stack. It’s a recurring show — one emerging vendor, one senior CISO pressure-testing it live, a new show every two weeks, with security teams watching.',
        bullets: [
            'Tell us what you have in mind — a CISO for a show, an audience to bring, or a way to amplify the series — and we’ll point you to the right fit.',
            'If it’s a match, we’ll come back with specifics on how partnering works across the run of shows.'
        ],
        closer: 'I’ll follow up personally to find the right fit. Glad you’re in.'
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
      <div style="background-color:#F1C40F;border-left:4px solid #1F1F1F;padding:14px 16px;margin:0 0 18px 0;">
        <div style="font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#1F1F1F;">Save the date</div>
        <div style="font-size:16px;font-weight:900;color:#111111;margin-top:4px;">${EVENT.dateLabel}</div>
        <div style="font-size:13px;color:#333333;margin-top:2px;">${EVENT.timeLine}</div>
      </div>
      <p style="margin:0 0 18px 0;font-size:16px;">${c.intro}</p>
      <ul style="margin:0 0 18px 0;padding-left:20px;">${bullets}</ul>
      <p style="margin:0 0 8px 0;font-size:15px;">${c.closer}</p>
      <p style="margin:14px 0 0 0;font-size:15px;font-weight:700;color:#111111;">— Asaf Katz, Risk Takers</p>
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
        if (!isBusinessEmail(email)) {
            return Response.json(
                { error: 'Please use your work email. Free inboxes like Gmail, Outlook, or Yahoo are not accepted.' },
                { status: 400 }
            );
        }

        // Extract the company domain from the business email (e.g. jane@acme.com -> acme.com).
        const emailDomain = extractEmailDomain(email);

        // 1. Persist the lead (service role bypasses RLS).
        const lead = await base44.asServiceRole.entities.AIDefenseStackLead.create({
            name,
            email,
            email_domain: emailDomain,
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
                    `Company domain: ${emailDomain || '(none)'}`,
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
