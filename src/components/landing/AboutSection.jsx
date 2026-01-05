import React from 'react';
import TornPaper from '../TornPaper';

export default function AboutSection() {
  return (
    <section className="py-20 px-4 sm:px-8 relative">
      <div className="max-w-4xl mx-auto">
        {/* Section header with torn paper */}
        <div className="mb-12">
          <TornPaper 
            variant="both" 
            bgColor="#1F1F1F" 
            className="inline-block"
            rotate={-0.5}
          >
            <h2 className="px-6 py-4 text-xl sm:text-2xl font-black text-white tracking-tight uppercase">
              About Risk Takers
            </h2>
          </TornPaper>
        </div>

        {/* Main copy */}
        <div className="space-y-6 text-lg sm:text-xl text-[#333333] leading-relaxed">
          <p>
            Risk Takers is a live conversation series exploring what happens when technology moves faster than our controls.
          </p>
          
          <p>
            Hosted by <strong className="text-[#111111]">Asaf Katz</strong>, the show brings together operators, founders, investors, and security leaders to talk honestly about risk, failure modes, and tradeoffs — especially as AI systems begin to act, not just advise.
          </p>

          {/* Stacked statements */}
          <div className="pt-6 space-y-2">
            <TornPaper variant="right" bgColor="#FFFFFF" className="inline-block" rotate={0.3}>
              <p className="px-4 py-2 text-[#111111] font-bold">No slides.</p>
            </TornPaper>
            <br />
            <TornPaper variant="right" bgColor="#FFFFFF" className="inline-block" rotate={-0.4}>
              <p className="px-4 py-2 text-[#111111] font-bold">No sales pitches.</p>
            </TornPaper>
            <br />
            <TornPaper variant="right" bgColor="#FFFFFF" className="inline-block" rotate={0.2}>
              <p className="px-4 py-2 text-[#111111] font-bold">No rehearsed answers.</p>
            </TornPaper>
          </div>
        </div>
      </div>
    </section>
  );
}