import React from 'react';
import HeroSection from '@/components/landing/HeroSection';
import AboutSection from '@/components/landing/AboutSection';
import CoreQuestions from '@/components/landing/CoreQuestions';
import EpisodesSection from '@/components/landing/EpisodesSection';
import HostSection from '@/components/landing/HostSection';
import SponsorshipsSection from '@/components/landing/SponsorshipsSection';
import FooterCTA from '@/components/landing/FooterCTA';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F4F2ED]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        
        * {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }
        
        ::selection {
          background: #F1C40F;
          color: #1F1F1F;
        }
      `}</style>
      
      <HeroSection />
      <AboutSection />
      <CoreQuestions />
      <EpisodesSection />
      <HostSection />
      <SponsorshipsSection />
      <FooterCTA />
    </div>
  );
}