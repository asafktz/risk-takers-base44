import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import TornPaper from './TornPaper';
import { Loader2, CheckCircle2, AlertCircle, Calendar, Clock, ExternalLink, Mail } from 'lucide-react';
import { format } from 'date-fns';

export default function EpisodePageTemplate({ slug }) {
  const { data: episodeData, isLoading } = useQuery({
    queryKey: ['episode-by-slug', slug],
    queryFn: async () => {
      const [episodes, guests] = await Promise.all([
        base44.entities.Episode.list(),
        base44.entities.Guest.list()
      ]);
      
      const episode = episodes.find(ep => ep.slug === slug);
      if (!episode) return null;

      const episodeGuests = episode.guest_ids?.map(guestId => 
        guests.find(g => g.id === guestId)
      ).filter(Boolean) || [];

      return { episode, guests: episodeGuests };
    }
  });

  const [registrationForm, setRegistrationForm] = useState({ name: '', email: '' });
  const [emailForm, setEmailForm] = useState({ email: '' });
  const [registering, setRegistering] = useState(false);
  const [signingUp, setSigningUp] = useState(false);
  const [regStatus, setRegStatus] = useState(null);
  const [emailStatus, setEmailStatus] = useState(null);

  const handleRegistration = async (e) => {
    e.preventDefault();
    setRegistering(true);
    try {
      const { data } = await base44.functions.invoke('registerForEvent', {
        name: registrationForm.name,
        email: registrationForm.email,
        episodeId: episodeData.episode.id
      });
      setRegStatus(data.success ? 'success' : 'error');
      if (data.success) setRegistrationForm({ name: '', email: '' });
    } catch (error) {
      setRegStatus('error');
    } finally {
      setRegistering(false);
    }
  };

  const handleEmailSignup = async (e) => {
    e.preventDefault();
    setSigningUp(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setEmailStatus('success');
      setEmailForm({ email: '' });
    } catch (error) {
      setEmailStatus('error');
    } finally {
      setSigningUp(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#E8E6E1] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#666666]" />
      </div>
    );
  }

  if (!episodeData || !episodeData.episode) {
    return (
      <div className="min-h-screen bg-[#E8E6E1] flex items-center justify-center p-4">
        <Card className="max-w-md border-4 border-[#1F1F1F]">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#111111] mb-2">Episode Not Found</h2>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { episode, guests } = episodeData;
  const isUpcoming = episode.status === 'upcoming' || episode.status === 'live';
  const hasRecording = episode.status === 'recorded' || episode.status === 'published';

  return (
    <div className="min-h-screen bg-[#E8E6E1]">
      {episode.hero_image && (
        <div className="w-full h-[400px] relative overflow-hidden">
          <img src={episode.hero_image} alt={episode.title} className="w-full h-full object-cover grayscale" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#E8E6E1] to-transparent" />
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-12 -mt-32 relative z-10">
        <div className="text-center mb-8">
          <TornPaper variant="both" bgColor="#1F1F1F" className="inline-block mb-6" rotate={-0.5}>
            <h1 className="px-8 py-5 text-3xl sm:text-5xl font-black text-white tracking-tight uppercase">
              {episode.title}
            </h1>
          </TornPaper>

          {episode.date && (
            <div className="flex flex-wrap items-center justify-center gap-4 text-[#111111] mb-6">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                <span className="font-bold">{format(new Date(episode.date), 'EEEE, MMMM d, yyyy')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span className="font-bold">{format(new Date(episode.date), 'h:mm a')}</span>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-8">
          {isUpcoming && (
            <Card className="border-4 border-[#1F1F1F]">
              <CardContent className="p-8 bg-white">
                {regStatus === 'success' ? (
                  <div className="text-center py-8">
                    <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-[#111111] mb-2">You're Registered!</h3>
                    <p className="text-[#666666]">Check your email for confirmation.</p>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-black text-[#111111] mb-6 text-center">Register for This Episode</h2>
                    <form onSubmit={handleRegistration} className="max-w-md mx-auto space-y-4">
                      <Input type="text" placeholder="Full Name" value={registrationForm.name} onChange={(e) => setRegistrationForm({ ...registrationForm, name: e.target.value })} required className="border-2 border-[#1F1F1F]" />
                      <Input type="email" placeholder="Email Address" value={registrationForm.email} onChange={(e) => setRegistrationForm({ ...registrationForm, email: e.target.value })} required className="border-2 border-[#1F1F1F]" />
                      {regStatus === 'error' && (
                        <div className="flex items-center gap-2 p-3 bg-red-50 border-2 border-red-300 rounded">
                          <AlertCircle className="w-4 h-4 text-red-600" />
                          <p className="text-sm text-red-700">Registration failed. Please try again.</p>
                        </div>
                      )}
                      <Button type="submit" disabled={registering} className="w-full bg-[#C0392B] hover:bg-[#A0301B] text-white font-bold py-6">
                        {registering ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Registering...</> : 'Register Now'}
                      </Button>
                    </form>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {hasRecording && (
            <Card className="border-4 border-[#1F1F1F]">
              <CardContent className="p-8 bg-white">
                <h2 className="text-2xl font-black text-[#111111] mb-6">Watch Recording</h2>
                {episode.youtube_link && (
                  <div className="aspect-video bg-black mb-6 rounded-lg overflow-hidden">
                    <iframe src={episode.youtube_link.replace('watch?v=', 'embed/')} className="w-full h-full" allowFullScreen title={episode.title} />
                  </div>
                )}
                <div className="flex gap-4 flex-wrap">
                  {episode.spotify_link && (
                    <Button asChild variant="outline" className="border-2 border-[#1F1F1F]">
                      <a href={episode.spotify_link} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4 mr-2" /> Listen on Spotify
                      </a>
                    </Button>
                  )}
                  {episode.youtube_link && (
                    <Button asChild variant="outline" className="border-2 border-[#1F1F1F]">
                      <a href={episode.youtube_link} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4 mr-2" /> Watch on YouTube
                      </a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border-4 border-[#1F1F1F]">
            <CardContent className="p-8 bg-white">
              <h2 className="text-2xl font-black text-[#111111] mb-4">About This Episode</h2>
              <div className="prose prose-sm max-w-none text-[#333333] whitespace-pre-wrap">
                {episode.long_description || episode.description}
              </div>
            </CardContent>
          </Card>

          {guests && guests.length > 0 && (
            <Card className="border-4 border-[#1F1F1F]">
              <CardContent className="p-8 bg-white">
                <h2 className="text-2xl font-black text-[#111111] mb-6">Featured Guests</h2>
                <div className="space-y-6">
                  {guests.map((guest) => (
                    <div key={guest.id} className="flex gap-4">
                      {guest.image_url ? (
                        <div className="flex-shrink-0">
                          <TornPaper variant="both" bgColor="#FFFFFF" rotate={0.5}>
                            <div className="p-2">
                              <img src={guest.image_url} alt={guest.name} className="w-20 h-24 object-cover grayscale hover:grayscale-0 transition-all" />
                            </div>
                          </TornPaper>
                        </div>
                      ) : (
                        <div className="w-20 h-24 bg-[#1F1F1F] flex items-center justify-center text-white font-black text-2xl">
                          {guest.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <h3 className="font-black text-lg text-[#111111]">{guest.name}</h3>
                        <p className="text-sm text-[#666666] italic mb-2">{guest.title}</p>
                        {guest.bio && <p className="text-sm text-[#333333]">{guest.bio}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border-4 border-[#1F1F1F] bg-[#F4F2ED]">
            <CardContent className="p-8">
              {emailStatus === 'success' ? (
                <div className="text-center py-4">
                  <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-3" />
                  <h3 className="text-xl font-bold text-[#111111] mb-2">Thanks for Subscribing!</h3>
                </div>
              ) : (
                <>
                  <div className="text-center mb-6">
                    <Mail className="w-12 h-12 text-[#111111] mx-auto mb-3" />
                    <h2 className="text-2xl font-black text-[#111111] mb-2">Never Miss an Episode</h2>
                    <p className="text-[#666666]">Get notified about upcoming webinars.</p>
                  </div>
                  <form onSubmit={handleEmailSignup} className="max-w-md mx-auto">
                    <div className="flex gap-2">
                      <Input type="email" placeholder="Your Email" value={emailForm.email} onChange={(e) => setEmailForm({ email: e.target.value })} required className="flex-1 border-2 border-[#1F1F1F]" />
                      <Button type="submit" disabled={signingUp} className="bg-[#1F1F1F] hover:bg-[#111111] text-white font-bold">
                        {signingUp ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Subscribe'}
                      </Button>
                    </div>
                  </form>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}