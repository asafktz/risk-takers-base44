import React from 'react';
import { Link } from 'react-router-dom';
import TornPaper from '../components/TornPaper';
import { setSEO, organizationJsonLd } from '@/lib/seo';

export default function About() {
  React.useEffect(() => {
    setSEO({
      title: 'About',
      description: 'Meet Risk Takers: conversations with builders, researchers, operators and investors about world models, digital twins, robotics, autonomous systems and cybersecurity.',
      path: '/about',
      jsonLd: [organizationJsonLd]
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#E8E6E1]">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-16">
        <div className="text-center mb-12">
          <TornPaper variant="both" bgColor="#1F1F1F" className="inline-block" rotate={-0.5}>
            <h1 className="px-8 py-5 text-3xl sm:text-5xl font-black text-white tracking-tight uppercase">
              About Risk Takers
            </h1>
          </TornPaper>
        </div>

        <div className="space-y-8 max-w-3xl mx-auto">
          <div className="border-y border-[#B7B7B7] py-8">
            <h2 className="text-2xl font-black text-[#111111] mb-4">What Is Risk Takers?</h2>
            <p className="text-[#333333] leading-relaxed mb-4">
              Risk Takers is an interview and live conversation series about the people building AI for the real world.
              We explore world models, digital twins, robotics and autonomous systems alongside the cybersecurity,
              trust and governance questions that come with them. We ask what works beyond the demo, what still
              breaks, and which technical and commercial choices matter.
            </p>
            <p className="text-[#333333] leading-relaxed mb-4">
              The conversation is for founders, researchers, engineers, operators, investors and security leaders.
              Whether you are developing a model, simulating a factory, deploying a robot or evaluating an investment,
              we want to understand the problem you are solving and the evidence behind your approach.
            </p>
            <p className="text-[#333333] leading-relaxed">
              Hosted by Asaf Katz, Risk Takers started with candid conversations about AI and cybersecurity.
              That community and its recordings remain part of the show as we broaden our focus to physical AI.
              Our world-models series is in development; speakers and dates will be announced when confirmed.
            </p>
            <Link to="/apply" className="inline-block mt-6 font-bold text-[#174C3C] underline underline-offset-4">Join the conversation as a guest</Link>
          </div>

          <div className="text-center">
            <Link
              to="/contact"
              className="inline-block bg-[#1F1F1F] hover:bg-[#111111] text-white font-bold px-8 py-3 rounded transition-colors"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
