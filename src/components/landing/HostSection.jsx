import React from 'react';
import TornPaper from '../TornPaper';

export default function HostSection() {
  return (
    <section className="py-20 px-4 sm:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Section header */}
        <div className="mb-12">
          <TornPaper 
            variant="both" 
            bgColor="#FFFFFF" 
            className="inline-block"
            rotate={-0.6}
          >
            <h2 className="px-6 py-4 text-xl sm:text-2xl font-black text-[#111111] tracking-tight">
              Your Host
            </h2>
          </TornPaper>
        </div>

        {/* Host card */}
        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* Photo */}
          <div className="flex-shrink-0">
            <TornPaper variant="both" bgColor="#FFFFFF" rotate={1}>
              <div className="p-3">
                <div className="w-48 h-56 bg-[#E5E3DE] overflow-hidden">
                  <img 
                    src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/695b5a111214c1e0b6066ef6/0a0be976c_1628702269205.jpeg"
                    alt="Asaf Katz"
                    className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500"
                  />
                </div>
              </div>
            </TornPaper>
          </div>

          {/* Info */}
          <div className="flex-1 pt-4">
            <h3 className="text-3xl sm:text-4xl font-black text-[#111111] mb-2">
              Asaf Katz
            </h3>
            <p className="text-lg text-[#666666] italic mb-6">
              Cybersecurity Investor & Advisor
            </p>
            
            <div className="space-y-4 text-[#333333] leading-relaxed">
              <p>
                Asaf has spent over a decade at the intersection of security, technology, and risk. As an investor, he's backed companies tackling identity, authorization, and AI safety before they became buzzwords.
              </p>
              <p>
                He started Risk Takers because the most important conversations about AI and security weren't happening in public — and they needed to.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}