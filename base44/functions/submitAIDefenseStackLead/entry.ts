import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// Where every signup notification goes.
const NOTIFY_EMAIL = 'asaf@linkedotter.com';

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

// Base44 Core.SendEmail only supports plain-text `body`, so build text, not HTML.
function confirmationBody(c: ReturnType<typeof buildConfirmation>) {
    const bullets = c.bullets.map((b) => `- ${b}`).join('\n');
    return [
        'RISK TAKERS — The AI Defense Stack',
        '',
        c.heading,
        '',
        c.intro,
        '',
        bullets,
        '',
        c.closer,
        '',
        '—',
        'Risk Takers — conversations at the edge of AI, cybersecurity, governance, and real-world risk.'
    ].join('\n');
}

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const body = await req.json();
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
            await base44.asServiceRole.integrations.Core.SendEmail({
                to: email,
                subject: c.subject,
                body: confirmationBody(c),
                from_name: 'Risk Takers'
            });
            notifications.confirmation = 'sent';
        } catch (confirmErr) {
            notifications.confirmation = `failed: ${confirmErr?.message || confirmErr}`;
            console.error('Confirmation email failed:', confirmErr);
        }

        // 3. Internal notification to staff for every signup.
        try {
            await base44.asServiceRole.integrations.Core.SendEmail({
                to: NOTIFY_EMAIL,
                from_name: 'AI Defense Stack',
                subject: `AI Defense Stack signup: ${ROLE_LABELS[role]} — ${company}`,
                body: [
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
            notifications.staff = 'sent';
        } catch (notifyErr) {
            notifications.staff = `failed: ${notifyErr?.message || notifyErr}`;
            console.error('Staff notification failed:', notifyErr);
        }

        return Response.json({ success: true, role, lead, notifications });
    } catch (error) {
        console.error('Error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});
