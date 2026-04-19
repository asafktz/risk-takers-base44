import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

const HOST_IMAGES = [
  'https://media.base44.com/images/public/695b5a111214c1e0b6066ef6/406b350dc_Gemini_Generated_Image_gmn8irgmn8irgmn8.png',
  'https://media.base44.com/images/public/695b5a111214c1e0b6066ef6/d4532a080_Gemini_Generated_Image_kfnopfkfnopfkfno.png',
  'https://media.base44.com/images/public/695b5a111214c1e0b6066ef6/fbcd30688_Gemini_Generated_Image_w7jf07w7jf07w7jf1.png',
];

export default function HeroNew() {
  const [currentImg, setCurrentImg] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImg(prev => (prev + 1) % HOST_IMAGES.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  const { data: nextEpisode } = useQuery({
    queryKey: ['nextEpisode'],
    queryFn: async () => {
      const episodes = await base44.entities.Episode.list('date');
      const now = new Date();
      const upcoming = episodes.filter(ep => new Date(ep.date) >= now);
      return upcoming[0] || null;
    }
  });

  return (
    <section className="relative bg-[#1F1F1F] overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-16 sm:py-24">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          
          {/* Left: Text */}
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-block bg-[#F1C40F] px-3 py-1 mb-6">
              <span className="text-xs font-black tracking-[0.2em] text-[#1F1F1F] uppercase">
                Live Webinar Series
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.05] tracking-tight mb-6">
              RISK<br />TAKERS
            </h1>

            <p className="text-lg sm:text-xl text-[#AAAAAA] max-w-xl mb-8 leading-relaxed">
              What really happens when AI moves from "pilot" to "production" across a company. Real stories, real tradeoffs, and practical playbooks.
            </p>

            <div className="space-y-2 mb-10">
              <p className="text-white font-bold text-base">No hype.</p>
              <p className="text-white font-bold text-base">No vendor pitches.</p>
              <p className="text-[#F1C40F] font-black text-lg">Just real stories, real tradeoffs, and practical playbooks.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              {nextEpisode && (
                <Button
                  asChild
                  className="bg-[#F1C40F] hover:bg-[#D4AC0D] text-[#1F1F1F] px-8 py-6 text-base font-bold tracking-wide transition-all hover:translate-y-[-2px]"
                >
                  <Link to={`${createPageUrl('Register')}?episodeId=${nextEpisode.id}`}>
                    Register for Next Episode
                  </Link>
                </Button>
              )}
              <Button
                variant="outline"
                className="border-2 border-[#555] text-white bg-transparent hover:bg-[#333] hover:text-white px-8 py-6 text-base font-bold tracking-wide transition-all"
                onClick={() => {
                  const el = document.getElementById('episodes');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Browse Episodes
              </Button>
            </div>
          </div>

          {/* Right: Fast-cut image */}
          <div className="relative w-72 h-80 sm:w-80 sm:h-96 lg:w-[400px] lg:h-[480px] flex-shrink-0">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImg}
                src={HOST_IMAGES[currentImg]}
                alt="Host"
                className="absolute inset-0 w-full h-full object-contain object-bottom drop-shadow-2xl"
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
              />
            </AnimatePresence>
            
            {/* Glow effect behind */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-16 bg-[#F1C40F] opacity-20 blur-3xl rounded-full" />
          </div>
        </div>
      </div>

      {/* Bottom edge */}
      <div className="absolute bottom-0 left-0 right-0 h-8 bg-[#F4F2ED]" 
        style={{ clipPath: 'polygon(0 40%, 2% 60%, 5% 30%, 8% 55%, 12% 25%, 15% 50%, 20% 35%, 25% 55%, 30% 30%, 35% 50%, 40% 25%, 45% 55%, 50% 35%, 55% 60%, 60% 30%, 65% 50%, 70% 25%, 75% 55%, 80% 35%, 85% 50%, 90% 30%, 95% 55%, 100% 40%, 100% 100%, 0 100%)' }}
      />
    </section>
  );
}