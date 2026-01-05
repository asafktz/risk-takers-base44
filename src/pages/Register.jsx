import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import TornPaper from '../components/TornPaper';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    eventId: null,
    dateId: null,
    refUrl: ''
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // 'success' or 'error'
  const [message, setMessage] = useState('');
  const [joinLink, setJoinLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    setMessage('');

    try {
      const { data } = await base44.functions.invoke('registerForEvent', {
        name: formData.name,
        email: formData.email,
        eventId: formData.eventId,
        dateId: formData.dateId,
        refUrl: formData.refUrl
      });

      if (data.success) {
        setStatus('success');
        setMessage('Successfully registered! Check your email for confirmation.');
        setJoinLink(data.data.join_link || '');
        setFormData({ name: '', email: '', eventId: null, dateId: null, refUrl: '' });
      } else {
        setStatus('error');
        setMessage('Something went wrong. Please try again.');
      }
    } catch (error) {
      setStatus('error');
      setMessage(error.response?.data?.error || 'Failed to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
          <p className="text-lg text-[#666666] max-w-lg mx-auto">
            Join us for honest conversations about AI adoption in production
          </p>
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
                  }}
                  variant="outline"
                  className="border-2 border-[#1F1F1F]"
                >
                  Register Another Person
                </Button>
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

                <div className="border-t-2 border-[#E8E6E1] pt-6">
                  <p className="text-sm text-[#666666] mb-4 italic">
                    Optional: Specify event details (leave blank to register for the next available event)
                  </p>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-[#111111] mb-2">
                        Event Registration URL
                      </label>
                      <Input
                        type="url"
                        placeholder="https://event.demio.com/..."
                        value={formData.refUrl}
                        onChange={(e) => setFormData({ ...formData, refUrl: e.target.value })}
                        className="border-2 border-[#E8E6E1] focus:border-[#666666]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-[#111111] mb-2">
                          Event ID
                        </label>
                        <Input
                          type="number"
                          placeholder="123"
                          value={formData.eventId || ''}
                          onChange={(e) => setFormData({ ...formData, eventId: e.target.value ? parseInt(e.target.value) : null })}
                          className="border-2 border-[#E8E6E1] focus:border-[#666666]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-[#111111] mb-2">
                          Date ID
                        </label>
                        <Input
                          type="number"
                          placeholder="35"
                          value={formData.dateId || ''}
                          onChange={(e) => setFormData({ ...formData, dateId: e.target.value ? parseInt(e.target.value) : null })}
                          className="border-2 border-[#E8E6E1] focus:border-[#666666]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {status === 'error' && (
                  <div className="flex items-start gap-3 p-4 bg-red-50 border-2 border-red-300 rounded">
                    <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-red-900">Registration Failed</p>
                      <p className="text-sm text-red-700">{message}</p>
                    </div>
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