import React from 'react';
import TornPaper from '../TornPaper';
import { ArrowRight } from 'lucide-react';

const questions = [
  { category: "World Models", text: "Learning how the world behaves, predicting what happens next, and separating compelling demos from useful capabilities." },
  { category: "Digital Twins & Simulation", text: "Representing real places and processes, testing what-if scenarios, and understanding where simulated results stop transferring." },
  { category: "Robotics & Autonomous Systems", text: "Turning perception and prediction into action, from robot learning to deployment, reliability and human oversight." },
  { category: "Building & Investing", text: "The choices behind models, data, infrastructure and applications. Who needs them, what holds them back, and where businesses can grow." },
  { category: "Cybersecurity & Trust", text: "Securing AI agents and systems, protecting data, and keeping meaningful control as software gains autonomy." }
];

export default function CoreQuestions() {
  return (
    <section id="topics" className="py-20 px-4 sm:px-8 relative scroll-mt-20">
      {/* Yellow tape divider */}
      <div className="absolute top-0 left-0 right-0 overflow-hidden">
        <TornPaper variant="both" bgColor="#F1C40F" className="h-3 w-[105%] -ml-[2.5%]" rotate={0.3} />
      </div>

      <div className="max-w-4xl mx-auto pt-8">
        {/* Section header */}
        <div className="mb-16">
          <TornPaper 
            variant="both" 
            bgColor="#FFFFFF" 
            className="inline-block"
            rotate={-0.8}
          >
            <h2 className="px-8 py-5 text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">
              What We Cover
            </h2>
          </TornPaper>
        </div>

        {/* Questions list */}
        <ul className="space-y-8 mb-12">
          {questions.map((question, index) => (
            <li key={index} className="flex items-start gap-4">
              <ArrowRight aria-hidden="true" className="text-[#C0392B] w-6 h-6 shrink-0 mt-1" />
              <div>
                <span className="text-base font-black text-[#C0392B] tracking-wide uppercase block mb-2">
                  {question.category}
                </span>
                <span className="text-lg sm:text-xl text-[#111111] leading-relaxed">
                  {question.text}
                </span>
              </div>
            </li>
          ))}
        </ul>

        {/* Kicker */}
        <TornPaper variant="both" bgColor="#FFFFFF" className="inline-block" rotate={0.4}>
          <p className="px-6 py-4 text-[#666666] text-base sm:text-lg italic">
            What can these systems do today, what still breaks, and what is worth building next?
          </p>
        </TornPaper>
      </div>

      {/* Yellow tape divider bottom */}
      <div className="absolute bottom-0 left-0 right-0 overflow-hidden">
        <TornPaper variant="both" bgColor="#F1C40F" className="h-3 w-[105%] -ml-[2.5%]" rotate={-0.2} />
      </div>
    </section>
  );
}
