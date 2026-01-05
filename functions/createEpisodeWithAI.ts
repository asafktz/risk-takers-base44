import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user || (user.role !== 'admin' && user.role !== 'producer')) {
            return Response.json({ error: 'Forbidden: Admin or Producer access required' }, { status: 403 });
        }

        const { description, images } = await req.json();

        if (!description) {
            return Response.json({ error: 'Description is required' }, { status: 400 });
        }

        // Use LLM to extract structured data
        const episodeData = await base44.asServiceRole.integrations.Core.InvokeLLM({
            prompt: `Extract structured episode data from this description: "${description}"
            
            Extract the following information:
            - Episode title
            - Episode description
            - Date and time (convert to ISO format if possible, otherwise use "2026-02-15T11:00:00")
            - Guests: array of guest objects with name, title, bio, linkedin_link (if mentioned)
            - Spotify link (if mentioned)
            - YouTube link (if mentioned)
            - Status (upcoming/live/recorded/published)
            - is_live boolean
            
            Be smart about inferring information. If something is not mentioned, use reasonable defaults or empty strings.`,
            add_context_from_internet: false,
            file_urls: images && images.length > 0 ? images : null,
            response_json_schema: {
                type: "object",
                properties: {
                    title: { type: "string" },
                    description: { type: "string" },
                    date: { type: "string" },
                    spotify_link: { type: "string" },
                    youtube_link: { type: "string" },
                    status: { type: "string", enum: ["upcoming", "live", "recorded", "published"] },
                    is_live: { type: "boolean" },
                    guests: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                name: { type: "string" },
                                title: { type: "string" },
                                bio: { type: "string" },
                                linkedin_link: { type: "string" }
                            }
                        }
                    }
                }
            }
        });

        // Create guests and collect their IDs
        const guestIds = [];
        const createdGuests = [];

        for (let i = 0; i < episodeData.guests.length; i++) {
            const guestData = episodeData.guests[i];
            
            // Add image URL if available
            if (images && images[i]) {
                guestData.image_url = images[i];
            }

            const guest = await base44.asServiceRole.entities.Guest.create(guestData);
            guestIds.push(guest.id);
            createdGuests.push(guest);
        }

        // Create episode
        const episode = await base44.asServiceRole.entities.Episode.create({
            title: episodeData.title,
            description: episodeData.description,
            date: episodeData.date,
            spotify_link: episodeData.spotify_link || '',
            youtube_link: episodeData.youtube_link || '',
            guest_ids: guestIds,
            is_live: episodeData.is_live || false,
            status: episodeData.status || 'upcoming'
        });

        return Response.json({
            success: true,
            episode,
            guests: createdGuests
        });
    } catch (error) {
        console.error('Error:', error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});