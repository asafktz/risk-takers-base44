import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { Resend } from 'npm:resend@4.0.0';

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { name, email, company, message } = await req.json();

        if (!name || !email || !company) {
            return Response.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Create sponsorship lead
        const lead = await base44.asServiceRole.entities.SponsorshipLead.create({
            name,
            email,
            company,
            message: message || '',
            status: 'new'
        });

        // Send confirmation email.
        // linkedotter.com is the verified Resend sending domain for this account;
        // risktakers.com is NOT verified, so sending from it silently fails.
        await resend.emails.send({
            from: 'Risk Takers <risktakers@linkedotter.com>',
            to: email,
            subject: 'Thank you for your interest in Risk Takers sponsorship',
            html: `
<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
            background-color: #F4F2ED;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #FFFFFF;
        }
        .header {
            background-color: #1F1F1F;
            padding: 40px 30px;
            text-align: center;
        }
        .logo {
            color: #FFFFFF;
            font-size: 28px;
            font-weight: 900;
            letter-spacing: -0.5px;
            text-transform: uppercase;
        }
        .content {
            padding: 40px 30px;
            color: #333333;
            line-height: 1.6;
        }
        .content h1 {
            color: #111111;
            font-size: 24px;
            font-weight: 900;
            margin: 0 0 20px 0;
        }
        .content p {
            margin: 0 0 16px 0;
            font-size: 16px;
        }
        .highlight {
            background-color: #F1C40F;
            padding: 20px;
            margin: 25px 0;
            border-left: 4px solid #1F1F1F;
        }
        .highlight p {
            margin: 0;
            font-weight: 600;
            color: #111111;
        }
        .footer {
            background-color: #E8E6E1;
            padding: 30px;
            text-align: center;
            color: #666666;
            font-size: 14px;
        }
        .footer strong {
            color: #111111;
            font-weight: 900;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">RISK TAKERS</div>
        </div>
        
        <div class="content">
            <h1>Thank you for your interest, ${name}</h1>
            
            <p>We've received your sponsorship inquiry for <strong>${company}</strong>.</p>
            
            <p>Risk Takers is currently unsponsored, and we're selective about partnerships. We only work with organizations that contribute real insight to conversations around AI, cybersecurity, and risk — not sales pitches.</p>
            
            <div class="highlight">
                <p>All sponsorships are disclosed, approved with guests, independent of content, and free from topic influence.</p>
            </div>
            
            <p>We'll review your inquiry and get back to you within 2-3 business days.</p>
            
            <p>In the meantime, feel free to check out our episodes and learn more about the conversations we're having.</p>
            
            <p>Thank you,<br>
            <strong>The Risk Takers Team</strong></p>
        </div>
        
        <div class="footer">
            <strong>RISK TAKERS</strong><br>
            Conversations at the edge of AI, cybersecurity, governance, and real-world risk.
        </div>
    </div>
</body>
</html>
            `
        });

        // Send Slack notification
        try {
            const accessToken = await base44.asServiceRole.connectors.getAccessToken("slack");
            await fetch('https://slack.com/api/chat.postMessage', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    channel: 'C086LME4MJP',
                    text: `📣 New Sponsorship Lead!\n\n*Name:* ${name}\n*Email:* ${email}\n*Company:* ${company}${message ? `\n*Message:* ${message}` : ''}`
                })
            });
        } catch (slackErr) {
            console.error('Slack notification failed:', slackErr);
        }

        return Response.json({ success: true, lead });
    } catch (error) {
        console.error('Error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});