import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const { name, email, episodeId } = await req.json();

        if (!name || !email) {
            return Response.json({ error: 'Name and email are required' }, { status: 400 });
        }

        // Get episode data to retrieve event details
        let episode = null;

        if (episodeId) {
            const episodes = await base44.asServiceRole.entities.Episode.filter({ id: episodeId });
            console.log('Episode found:', episodes);
            if (episodes && episodes.length > 0) {
                episode = episodes[0];
            }
        }

        const isLinkedInLive = episode?.platform === 'linkedin_live';

        if (isLinkedInLive) {
            // LinkedIn Live flow: save attendee and email them the link
            const attendeeData = {
                full_name: name,
                email: email,
                episode_ids: episodeId ? [episodeId] : [],
                subscription_type: 'episode',
                join_link: episode.linkedin_live_url || null
            };

            await base44.asServiceRole.entities.Attendee.create(attendeeData);

            // Email the LinkedIn Live link to the registrant
            const resendApiKey = Deno.env.get("RESEND_API_KEY");
            if (resendApiKey) {
                try {
                    await fetch('https://api.resend.com/emails', {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${resendApiKey}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            from: 'Risk Takers <onboarding@resend.dev>',
                            to: email,
                            subject: `You're registered: ${episode.title}`,
                            html: `
                                <h2>Hey ${name}!</h2>
                                <p>You're registered for <strong>${episode.title}</strong>.</p>
                                <p>This episode is streaming live on LinkedIn. Join here:</p>
                                <p><a href="${episode.linkedin_live_url}" style="display:inline-block;padding:12px 24px;background:#0A66C2;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;">Join on LinkedIn Live</a></p>
                                <p>See you there!</p>
                            `
                        })
                    });
                } catch (emailErr) {
                    console.error('Email send failed:', emailErr);
                }
            }
        } else {
            // Demio flow
            const eventId = episode?.event_id;
            const dateId = episode?.date_id;
            const refUrl = episode?.event_registration_url;

            const demioApiSecret = Deno.env.get("DemioAPISECRET");
            const demioApiKey = Deno.env.get("DEMIO_API_KEY");
            
            if (!demioApiSecret || !demioApiKey) {
                return Response.json({ error: 'Demio API credentials not configured' }, { status: 500 });
            }

            const params = { name, email };
            if (eventId) params.id = eventId;
            if (refUrl) params.ref_url = refUrl;
            if (dateId) params.date_id = dateId;
            
            const queryParams = new URLSearchParams(params).toString();
            const webhookUrl = `https://primary-production-26808.up.railway.app/webhook/bcea0fb7-0c87-4a15-82d7-3dbc57ce16d2?${queryParams}`;

            console.log('Webhook Request:', { url: webhookUrl });

            const demioResponse = await fetch(webhookUrl, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Api-Key': demioApiKey,
                    'Api-Secret': demioApiSecret
                }
            });

            const result = await demioResponse.json();
            console.log('Demio API Response:', result);

            if (!demioResponse.ok) {
                console.error('Demio API error:', result);
                return Response.json({ 
                    error: 'Failed to register for event',
                    details: result
                }, { status: demioResponse.status });
            }

            // Save attendee to database
            const attendeeData = {
                full_name: name,
                email: email,
                episode_ids: episodeId ? [episodeId] : [],
                subscription_type: 'episode',
                hash: result[0]?.hash || null,
                join_link: result[0]?.join_link || null
            };

            await base44.asServiceRole.entities.Attendee.create(attendeeData);

            var demioResult = result;
        }

        // Send Slack notification
        try {
            const accessToken = await base44.asServiceRole.connectors.getAccessToken("slack");
            const episodeTitle = episode?.title || 'Newsletter';
            const platform = isLinkedInLive ? ' (LinkedIn Live)' : '';
            
            await fetch('https://slack.com/api/chat.postMessage', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    channel: 'C086LME4MJP',
                    text: `🎉 New Registration!\n\n*Name:* ${name}\n*Email:* ${email}\n*Episode:* ${episodeTitle}${platform}`
                })
            });
        } catch (slackError) {
            console.error('Slack notification failed:', slackError);
        }

        return Response.json({
            success: true,
            data: isLinkedInLive ? [{ join_link: episode.linkedin_live_url }] : (demioResult || [])
        });
    } catch (error) {
        console.error('Error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});