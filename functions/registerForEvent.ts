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
            
            if (episode) {
                eventId = episode.event_id;
                dateId = episode.date_id;
                refUrl = episode.event_registration_url;
            }
        }

        const demioApiSecret = Deno.env.get("DemioAPISECRET");
        const demioApiKey = Deno.env.get("DEMIO_API_KEY");
        
        if (!demioApiSecret || !demioApiKey) {
            return Response.json({ error: 'Demio API credentials not configured' }, { status: 500 });
        }

        // Call Demio API
        const demioResponse = await fetch('https://my.demio.com/api/v1/event/register', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Api-Key': demioApiKey,
                'Api-Secret': demioApiSecret
            },
            body: JSON.stringify({
                id: eventId || null,
                ref_url: refUrl || null,
                date_id: dateId || null,
                name: name,
                email: email
            })
        });

        if (!demioResponse.ok) {
            const errorText = await demioResponse.text();
            console.error('Demio API error:', errorText);
            return Response.json({ 
                error: 'Failed to register for event',
                details: errorText 
            }, { status: demioResponse.status });
        }

        const result = await demioResponse.json();

        return Response.json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error('Error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});