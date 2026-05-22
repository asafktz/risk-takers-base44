import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import EpisodesManager from '../components/admin/EpisodesManager';
import GuestsManager from '../components/admin/GuestsManager';
import AIEpisodeCreator from '../components/admin/AIEpisodeCreator';
import GuestIntakeManager from '../components/admin/GuestIntakeManager';
import { setSEO } from '@/lib/seo';

export default function Admin() {
  useEffect(() => {
    setSEO({
      title: 'Admin',
      description: 'Risk Takers admin dashboard.',
      path: '/Admin',
      noindex: true
    });
  }, []);

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.auth.me()
      .then(u => {
        setUser(u);
      })
      .catch(error => {
        console.error("Auth error:", error);
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F2ED] flex items-center justify-center">
        <p className="text-[#666666]">Loading...</p>
      </div>
    );
  }

  if (!user || (user.role !== 'admin' && user.role !== 'producer')) {
    return (
      <div className="min-h-screen bg-[#F4F2ED] flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-black text-[#C0392B] mb-4">Access Denied</h1>
          <p className="text-[#666666]">You need admin or producer access to view this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F2ED] p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-black text-[#111111] mb-2">Admin Dashboard</h1>
          <p className="text-[#666666]">Manage episodes, guests, and create new episodes with AI</p>
        </div>

        <Tabs defaultValue="ai" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="ai">🤖 AI Episode Creator</TabsTrigger>
            <TabsTrigger value="episodes">📺 Episodes</TabsTrigger>
            <TabsTrigger value="guests">👥 Guests</TabsTrigger>
            <TabsTrigger value="intake">📋 Guest Intakes</TabsTrigger>
          </TabsList>

          <TabsContent value="ai">
            <AIEpisodeCreator />
          </TabsContent>

          <TabsContent value="episodes">
            <EpisodesManager />
          </TabsContent>

          <TabsContent value="guests">
            <GuestsManager />
          </TabsContent>

          <TabsContent value="intake">
            <GuestIntakeManager />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
