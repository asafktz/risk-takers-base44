import React from 'react';
import TornPaper from '../TornPaper';
import EpisodeCard from './EpisodeCard';

const episodes = [
  {
    title: "AI Security / Securing the Use of AI Is Going to Kill Me.",
    guests: [
      {
        name: "Rock Lambros",
        title: "CEO @ RockCyber | AI & Cybersecurity CxO Advisor",
        image: "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/695b5a111214c1e0b6066ef6/4b083dcf7_rocklambrose.jpg"
      },
      {
        name: "Ari Marzuk",
        title: "Senior AI Security Researcher",
        image: "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/695b5a111214c1e0b6066ef6/57d57f231_arimarzuk.jpg"
      }
    ],
    description: "A conversation about IDEsaster, agentic risk, authorization, MCP, and what security leaders are learning the hard way.",
    date: "Tue, 20 Jan",
    times: {
      primary: "11:00 AM ET | 10:00 AM CT | 9:00 AM MT | 8:00 AM PT",
      international: "5:00 PM CET | 4:00 PM UK | 6:00 PM Israel"
    },
    isLive: true
  },
  {
    title: "When Authorization Meets Agentic AI",
    guest: "Sarah Chen",
    guestTitle: "VP Engineering, Identity Platform",
    guestImage: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&crop=face",
    description: "What happens when your AI agent needs permissions you never anticipated? We dig into the messy reality of identity and access in agentic systems.",
    date: "Tue, 27 Jan",
    times: {
      primary: "11:00 AM ET | 10:00 AM CT | 9:00 AM MT | 8:00 AM PT",
      international: "5:00 PM CET | 4:00 PM UK | 6:00 PM Israel"
    },
    isLive: false
  },
  {
    title: "The CISO's AI Dilemma",
    guest: "Marcus Webb",
    guestTitle: "Former CISO, Fortune 100",
    guestImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
    description: "Balancing innovation pressure against security reality. How security leaders are navigating the AI adoption wave without losing their minds.",
    date: "Tue, 3 Feb",
    times: {
      primary: "11:00 AM ET | 10:00 AM CT | 9:00 AM MT | 8:00 AM PT",
      international: "5:00 PM CET | 4:00 PM UK | 6:00 PM Israel"
    },
    isLive: false
  }
];

export default function EpisodesSection() {
  return (
    <section className="py-20 px-4 sm:px-8 bg-[#E8E6E1]">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="mb-16">
          <TornPaper 
            variant="both" 
            bgColor="#1F1F1F" 
            className="inline-block"
            rotate={0.5}
          >
            <h2 className="px-8 py-5 text-2xl sm:text-3xl font-black text-white tracking-tight uppercase">
              Episodes
            </h2>
          </TornPaper>
        </div>

        {/* Episodes grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {episodes.map((episode, index) => (
            <EpisodeCard key={index} episode={episode} />
          ))}
        </div>
      </div>
    </section>
  );
}