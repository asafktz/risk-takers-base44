import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import Navbar from '@/components/landing/Navbar';
import HeroNew from '@/components/landing/HeroNew';
import AboutSection from '@/components/landing/AboutSection';
import CoreQuestions from '@/components/landing/CoreQuestions';
import EpisodesSection from '@/components/landing/EpisodesSection';
import HostSection from '@/components/landing/HostSection';
import SponsorshipsSection from '@/components/landing/SponsorshipsSection';
import FooterCTA from '@/components/landing/FooterCTA';

export default function Home() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    base44.auth.me().then(u => {
      if (u?.role === 'producer') {
        navigate(createPageUrl('Admin'));
      } else {
        setUser(u);
      }
    }).catch(() => {
      setUser(null);
    });
  }, [navigate]);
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
      
      <Navbar />
      <HeroNew />
      <AboutSection />
      <CoreQuestions />
      <EpisodesSection />
      <HostSection />
      <SponsorshipsSection />
      <FooterCTA />
    </div>
  );
}