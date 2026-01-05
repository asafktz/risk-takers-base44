import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import TornPaper from '../components/TornPaper';
import { Loader2, CheckCircle2, AlertCircle, Calendar, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function Register() {
  const urlParams = new URLSearchParams(window.location.search);
  const episodeId = urlParams.get('episodeId');

  const { data: episode, isLoading: loadingEpisode } = useQuery({
    queryKey: ['episode', episodeId],
    queryFn: async () => {
      if (!episodeId) return null;
      const episodes = await base44.entities.Episode.list();
      return episodes.find(ep => ep.id === episodeId);
    },
    enabled: !!episodeId
  });

  const [formData, setFormData] = useState({
    name: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState('');
  const [joinLink, setJoinLink] = useState('');
  const [debugInfo, setDebugInfo] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    setMessage('');

    try {
      const { data } = await base44.functions.invoke('registerForEvent', {
        name: formData.name,
        email: formData.email,
        episodeId: episodeId
      });

      console.log('Registration response:', data);
      
      if (data.success) {
        setStatus('success');
        setMessage('Successfully registered! Check your email for confirmation.');
        setJoinLink(data.data.join_link || '');
        setDebugInfo(data.debug);
        setFormData({ name: '', email: '' });
      } else {
        setStatus('error');
        setMessage('Something went wrong. Please try again.');
        setDebugInfo(data.debug);
      }
    } catch (error) {
      console.error('Registration error:', error);
      setStatus('error');
      setMessage(error.response?.data?.error || 'Failed to register. Please try again.');
      if (error.response?.data?.debug) {
        setDebugInfo(error.response.data.debug);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loadingEpisode) {
    return (
      <div className="min-h-screen bg-[#E8E6E1] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#666666]" />
      </div>
    );
  }

  if (episodeId && !episode) {
    return (
      <div className="min-h-screen bg-[#E8E6E1] flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#111111] mb-2">Episode Not Found</h2>
            <p className="text-[#666666]">The episode you're trying to register for could not be found.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E8E6E1] flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <TornPaper 
            variant="both" 
            bgColor="#1F1F1F" 
            className="inline-block mb-6"
            rotate={-0.5}
          >
            <h1 className="px-8 py-5 text-3xl sm:text-4xl font-black text-white tracking-tight uppercase">
              Register for Risk Takers
            </h1>
          </TornPaper>
          {episode ? (
            <div className="max-w-lg mx-auto">
              <h2 className="text-2xl font-black text-[#111111] mb-3">{episode.title}</h2>
              <div className="flex items-center justify-center gap-4 text-[#666666]">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{format(new Date(episode.date), 'PPP')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{format(new Date(episode.date), 'p')}</span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-lg text-[#666666] max-w-lg mx-auto">
              Join us for honest conversations about AI adoption in production
            </p>
          )}
        </div>

        {/* Registration Form */}
        <Card className="border-4 border-[#1F1F1F] shadow-2xl">
          <CardHeader className="bg-[#F4F2ED] border-b-4 border-[#1F1F1F]">
            <CardTitle className="text-2xl font-black text-[#111111]">
              Event Registration
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 sm:p-8 bg-white">
            {status === 'success' ? (
              <div className="text-center py-8">
                <div className="mb-4 flex justify-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-10 h-10 text-green-600" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-[#111111] mb-2">You're Registered!</h3>
                <p className="text-[#666666] mb-4">{message}</p>
                {joinLink && (
                  <div className="mb-6">
                    <a 
                      href={joinLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block bg-[#C0392B] hover:bg-[#A0301B] text-white font-bold px-8 py-3 rounded transition-colors"
                    >
                      Join Event Now
                    </a>
                  </div>
                )}
                <Button 
                  onClick={() => {
                    setStatus(null);
                    setJoinLink('');
                    setDebugInfo(null);
                  }}
                  variant="outline"
                  className="border-2 border-[#1F1F1F]"
                >
                  Register Another Person
                </Button>
                
                {debugInfo && (
                  <div className="mt-6 p-4 bg-gray-100 rounded text-left text-xs">
                    <p className="font-bold mb-2">Debug Info:</p>
                    <div className="space-y-2">
                      <div>
                        <p className="font-semibold">Request:</p>
                        <pre className="bg-white p-2 rounded overflow-auto">{JSON.stringify(debugInfo.request, null, 2)}</pre>
                      </div>
                      <div>
                        <p className="font-semibold">Response:</p>
                        <pre className="bg-white p-2 rounded overflow-auto">{JSON.stringify(debugInfo.response, null, 2)}</pre>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-[#111111] mb-2">
                    Full Name *
                  </label>
                  <Input
                    type="text"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="border-2 border-[#1F1F1F] focus:border-[#C0392B] text-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-[#111111] mb-2">
                    Email Address *
                  </label>
                  <Input
                    type="email"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="border-2 border-[#1F1F1F] focus:border-[#C0392B] text-lg"
                  />
                </div>

                {status === 'error' && (
                  <div>
                    <div className="flex items-start gap-3 p-4 bg-red-50 border-2 border-red-300 rounded">
                      <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-bold text-red-900">Registration Failed</p>
                        <p className="text-sm text-red-700">{message}</p>
                      </div>
                    </div>
                    
                    {debugInfo && (
                      <div className="mt-4 p-4 bg-gray-100 rounded text-left text-xs">
                        <p className="font-bold mb-2">Debug Info:</p>
                        <div className="space-y-2">
                          <div>
                            <p className="font-semibold">Request:</p>
                            <pre className="bg-white p-2 rounded overflow-auto">{JSON.stringify(debugInfo.request, null, 2)}</pre>
                          </div>
                          <div>
                            <p className="font-semibold">Response:</p>
                            <pre className="bg-white p-2 rounded overflow-auto">{JSON.stringify(debugInfo.response, null, 2)}</pre>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <Button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-[#C0392B] hover:bg-[#A0301B] text-white font-bold text-lg py-6"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Registering...
                    </>
                  ) : (
                    'Complete Registration'
                  )}
                </Button>

                <p className="text-xs text-center text-[#666666]">
                  By registering, you agree to receive email communications about the event
                </p>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}