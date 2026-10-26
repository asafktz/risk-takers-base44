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
            Risk Takers brings together the people building, deploying and investing in the next generation of AI, from digital systems to the physical world.
          </p>

          <p>
            We explore world models, digital twins, robotics and autonomous systems: how they learn, how we test them, and what it takes to make them work in the real world. Cybersecurity, trust and governance remain part of that conversation.
          </p>

          <p>
            We welcome founders, researchers, engineers, operators, investors and security leaders. Different perspectives, concrete examples, and room to disagree.
          </p>

          {/* Stacked statements */}
          <div className="pt-6 space-y-2">
            <TornPaper variant="right" bgColor="#FFFFFF" className="inline-block" rotate={0.3}>
              <p className="px-4 py-2 text-[#111111] font-bold">No hype.</p>
            </TornPaper>
            <br />
            <TornPaper variant="right" bgColor="#FFFFFF" className="inline-block" rotate={-0.4}>
              <p className="px-4 py-2 text-[#111111] font-bold">No vendor pitches.</p>
            </TornPaper>
            <br />
            <TornPaper variant="right" bgColor="#FFFFFF" className="inline-block" rotate={0.2}>
              <p className="px-4 py-2 text-[#111111] font-bold">Just real stories, real tradeoffs, and practical playbooks.</p>
            </TornPaper>
          </div>
        </div>
      </div>
    </section>
  );
}
