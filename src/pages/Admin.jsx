import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import EpisodesManager from '../components/admin/EpisodesManager';
import GuestsManager from '../components/admin/GuestsManager';
import AIEpisodeCreator from '../components/admin/AIEpisodeCreator';

export default function Admin() {
  return (
    <div className="min-h-screen bg-[#F4F2ED] p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-black text-[#111111] mb-2">Admin Dashboard</h1>
          <p className="text-[#666666]">Manage episodes, guests, and create new episodes with AI</p>
        </div>

        <Tabs defaultValue="ai" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="ai">🤖 AI Episode Creator</TabsTrigger>
            <TabsTrigger value="episodes">📺 Episodes</TabsTrigger>
            <TabsTrigger value="guests">👥 Guests</TabsTrigger>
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
        </Tabs>
      </div>
    </div>
  );
}