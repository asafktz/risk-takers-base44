import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { Resend } from 'npm:resend@4.0.0';
import { isValidPhoneNumber, parsePhoneNumber } from 'npm:libphonenumber-js@1.13.5';

// Bump on redeploy so deploy status can be polled via {"ping":true}.
const VERSION = 'vendor-v4-series';

const NOTIFY_EMAIL = 'asaf@linkedotter.com';
const FROM = 'Risk Takers <risktakers@linkedotter.com>';
const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

// Event date/time — keep in sync with src/lib/event.js (date may change).
const EVENT = {
    dateLabel: 'Tuesday, September 1, 2026',
    timeLine: '1:00 PM New York (ET) · 10:00 AM Los Angeles (PT) · 8:00 PM Israel'
};

// Free / personal email providers we don't accept — keep in sync with src/lib/email.js.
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

function validPhone(value: string): boolean {
    const v = (value || '').trim();
    if (!v) return false;
    try {
        return v.startsWith('+') ? isValidPhoneNumber(v) : isValidPhoneNumber(v, 'US');
    } catch {
        return false;
    }
}

function normalizePhone(value: string): string {
    const v = (value || '').trim();
    try {
        const p = v.startsWith('+') ? parsePhoneNumber(v) : parsePhoneNumber(v, 'US');
        return p ? p.number : v;
    } catch {
        return v;
    }
}

// Fetch the company homepage and pull readable text + signals for triage.
async function scanSite(url: string): Promise<{ summary: string; signals: string[] }> {
    const signals: string[] = [];
    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(url, {
            signal: controller.signal,
            redirect: 'follow',
            headers: { 'User-Agent': 'RiskTakers-VendorScan/1.0' }
        });
        clearTimeout(timer);
        if (!res.ok) return { summary: `(could not fetch site: HTTP ${res.status})`, signals };

        const html = await res.text();
        const text = html
            .replace(/<script[\s\S]*?<\/script>/gi, ' ')
            .replace(/<style[\s\S]*?<\/style>/gi, ' ')
            .replace(/<[^>]+>/g, ' ')
            .replace(/&[a-z]+;/gi, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        const lower = text.toLowerCase();

        const has = (...words: string[]) => words.some((w) => lower.includes(w));
        if (has('artificial intelligence', ' ai ', 'ai-', 'llm', 'genai', 'agentic', 'ai agent')) signals.push('AI/LLM language');
        if (has('security', 'cyber', 'threat', 'attack', 'soc', 'detection', 'vulnerab')) signals.push('Security positioning');
        if (has('identity', 'non-human identity', 'access', 'privilege')) signals.push('Identity');
        if (has('api', 'appsec', 'application security', 'waf')) signals.push('AppSec/API');
        if (has('endpoint', 'browser', 'device')) signals.push('Endpoint/Browser');
        if (has('data security', 'posture', 'dspm', 'sensitive data')) signals.push('Data/Posture');
        if (has('detection', 'response', 'soar', 'automation', 'triage')) signals.push('SecOps automation');
        if (has('demo', 'request a demo', 'book a demo', 'watch the demo')) signals.push('Has demo CTA');
        if (has('customers', 'trusted by', 'case study', 'case studies')) signals.push('Customer proof on site');
        if (has('series a', 'series b', 'seed round', 'raised', 'backed by', 'funding')) signals.push('Funding mentioned');
        const founded = text.match(/founded in (\d{4})|since (\d{4})|©\s?(\d{4})/i);
        if (founded) signals.push(`Year on site: ${founded[1] || founded[2] || founded[3]}`);

        const summary = text.slice(0, 1500);
        return { summary: summary || '(no readable text found)', signals };
    } catch (e) {
        return { summary: `(site scan failed: ${(e as Error)?.message || e})`, signals };
    }
}

function suggestBand(signals: string[], note: string): string {
    let score = 0;
    if (signals.some((s) => s.includes('AI/LLM'))) score += 2;
    if (signals.some((s) => s.includes('Security'))) score += 2;
    if (signals.some((s) => s.includes('Customer') || s.includes('Funding'))) score += 1;
    if (signals.some((s) => s.includes('demo'))) score += 1;
    if (note && /https?:\/\//i.test(note)) score += 1; // shared a demo/site link
    if (score >= 5) return 'B+ (worth a screening call)';
    if (score >= 3) return 'Review (mixed signals)';
    return 'Low signal (manual review)';
}

Deno.serve(async (req) => {
    try {
        const body = await req.json();
        if (body && body.ping === true) {
            return Response.json({ ok: true, version: VERSION });
        }

        const base44 = createClientFromRequest(req);
        const {
            name = '',
            work_email = '',
            phone = '',
            company = '',
            note = '',
            presenter = '',
            target_accounts = ''
        } = body;

        if (!name || !work_email || !phone || !company) {
            return Response.json({ error: 'Missing required fields' }, { status: 400 });
        }
        if (!isBusinessEmail(work_email)) {
            return Response.json(
                { error: 'Please use your work email. Free inboxes like Gmail, Outlook, or Yahoo are not accepted.' },
                { status: 400 }
            );
        }
        if (!validPhone(phone)) {
            return Response.json(
                { error: 'Please enter a valid phone number, including country code (e.g. +1 415 555 0123).' },
                { status: 400 }
            );
        }

        const emailDomain = extractEmailDomain(work_email);
        const website = `https://${emailDomain}`;
        const phoneE164 = normalizePhone(phone);

        // Background dossier: scan the company site.
        const { summary, signals } = await scanSite(website);
        const suggested_band = suggestBand(signals, note);

        const application = await base44.asServiceRole.entities.VendorApplication.create({
            name,
            work_email,
            email_domain: emailDomain,
            phone: phoneE164,
            company,
            website,
            note: note || '',
            presenter: presenter || '',
            target_accounts: target_accounts || '',
            site_summary: summary,
            signals,
            suggested_band,
            status: 'new'
        });

        const notifications = { confirmation: 'pending', staff: 'pending' };

        // Warm, generic confirmation to the applicant (no scoring language).
        try {
            const first = (name || '').trim().split(/\s+/)[0] || 'there';
            const res = await resend.emails.send({
                from: FROM,
                to: work_email,
                subject: 'Your AI Defense Stack application is in',
                html: `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#F4F2ED;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#fff;">
    <div style="background:#1F1F1F;padding:34px 30px;text-align:center;">
      <div style="color:#fff;font-size:26px;font-weight:900;text-transform:uppercase;">RISK TAKERS</div>
      <div style="color:#F1C40F;font-size:13px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin-top:6px;">The AI Defense Stack</div>
    </div>
    <div style="padding:34px 30px;color:#333;line-height:1.6;">
      <h1 style="color:#111;font-size:22px;font-weight:900;margin:0 0 16px;">Thanks, ${first} — your application is in</h1>
      <div style="background:#F1C40F;border-left:4px solid #1F1F1F;padding:14px 16px;margin:0 0 18px;">
        <div style="font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#1F1F1F;">The series</div>
        <div style="font-size:16px;font-weight:900;color:#111;margin-top:4px;">Launches ${EVENT.dateLabel}</div>
        <div style="font-size:13px;color:#333;margin-top:2px;">${EVENT.timeLine} · new show every two weeks</div>
      </div>
      <p style="margin:0 0 16px;font-size:16px;">We review every applicant for fit before we follow up. Each show puts exactly one emerging vendor on stage, so slots are genuinely limited — we're looking for a real, demoable AI-era product that can stand up to a senior CISO's questions live.</p>
      <p style="margin:0 0 16px;font-size:16px;">If there's a fit, you'll hear from us with next steps, the show you're being considered for, and the participation brief. Each episode pairs you with one senior CISO who will pressure-test your demo unscripted — so come ready to show the real thing, not a deck. If the timing isn't right for this run of shows, we'll tell you that too — straight, no ghosting.</p>
      <p style="margin:0;font-size:15px;font-weight:700;">— Asaf Katz, Risk Takers</p>
    </div>
  </div></body></html>`
            });
            notifications.confirmation = res?.error ? `failed: ${res.error.message}` : 'sent';
        } catch (e) {
            notifications.confirmation = `failed: ${(e as Error)?.message || e}`;
        }

        // Internal dossier to staff.
        try {
            const res = await resend.emails.send({
                from: FROM,
                to: NOTIFY_EMAIL,
                subject: `Vendor application: ${company}`,
                text: [
                    `New vendor application — ${company}`,
                    `Suggested band (heuristic): ${suggested_band}`,
                    '',
                    `Name: ${name}`,
                    `Work email: ${work_email}`,
                    `Phone: ${phoneE164}`,
                    `Company: ${company}`,
                    `Website: ${website}`,
                    `Presenter: ${presenter || '(not given)'}`,
                    `Target accounts they want invited: ${target_accounts || '(none)'}`,
                    `Their note: ${note || '(none)'}`,
                    '',
                    `Site signals: ${signals.length ? signals.join(', ') : '(none detected)'}`,
                    '',
                    'Site summary:',
                    summary
                ].join('\n')
            });
            notifications.staff = res?.error ? `failed: ${res.error.message}` : 'sent';
        } catch (e) {
            notifications.staff = `failed: ${(e as Error)?.message || e}`;
        }

        return Response.json({ success: true, version: VERSION, application, notifications });
    } catch (error) {
        console.error('Error:', error);
        return Response.json({ error: (error as Error).message }, { status: 500 });
    }
});
