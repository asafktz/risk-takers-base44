import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const { name, email, episodeId } = await req.json();

        if (!name || !email) {
            return Response.json({ error: 'Name and email are required' }, { status: 400 });
        }

        // Get episode data to retrieve event details
        let eventId = null;
        let dateId = null;
        let refUrl = null;

        if (episodeId) {
            const episodes = await base44.asServiceRole.entities.Episode.list();
            const episode = episodes.find(ep => ep.id === episodeId);
            
            console.log('Episode found:', episode);
            
            if (episode) {
                eventId = episode.event_id;
                dateId = episode.date_id;
                refUrl = episode.event_registration_url;
                console.log('Extracted event details:', { eventId, dateId, refUrl });
            }
        }

        const demioApiSecret = Deno.env.get("DemioAPISECRET");
        const demioApiKey = Deno.env.get("DEMIO_API_KEY");
        
        if (!demioApiSecret || !demioApiKey) {
            return Response.json({ error: 'Demio API credentials not configured' }, { status: 500 });
        }

        // Prepare request body
        const requestBody = {
            id: eventId || null,
            ref_url: refUrl || null,
            date_id: dateId || null,
            name: name,
            email: email
        };

        // Build query string for GET request - only include non-empty values
        const params = { name, email };
        if (eventId) params.id = eventId;
        if (refUrl) params.ref_url = refUrl;
        if (dateId) params.date_id = dateId;
        
        const queryParams = new URLSearchParams(params).toString();

        const webhookUrl = `https://primary-production-26808.up.railway.app/webhook/bcea0fb7-0c87-4a15-82d7-3dbc57ce16d2?${queryParams}`;

        console.log('Webhook Request:', {
            url: webhookUrl,
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Api-Key': demioApiKey,
                'Api-Secret': '***'
            }
        });

        // Call Webhook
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
                details: result,
                debug: {
                    request: requestBody,
                    response: result
                }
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

        // Send Slack notification
        try {
            const accessToken = await base44.asServiceRole.connectors.getAccessToken("slack");
            const episodeTitle = episodeId ? (await base44.asServiceRole.entities.Episode.list()).find(ep => ep.id === episodeId)?.title : 'Newsletter';
            
            await fetch('https://slack.com/api/chat.postMessage', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    channel: 'C086LME4MJP',
                    text: `🎉 New Registration!\n\n*Name:* ${name}\n*Email:* ${email}\n*Episode:* ${episodeTitle || 'General subscription'}`
                })
            });
        } catch (slackError) {
            console.error('Slack notification failed:', slackError);
            // Don't fail the registration if Slack fails
        }

        return Response.json({
            success: true,
            data: result,
            debug: {
                request: requestBody,
                response: result
            }
        });
    } catch (error) {
        console.error('Error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});