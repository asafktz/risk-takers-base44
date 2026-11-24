import React from 'react';
import TornPaper from '../TornPaper';

const questions = [
  { category: "AI", text: "AI agents, enterprise adoption, models, data and infrastructure. What creates useful capabilities, and what does it take to put them into production?" },
  { category: "Cyber", text: "Cybersecurity, privacy, trust and governance. How do we secure AI systems, protect data, and keep meaningful control as software gains autonomy?" },
  { category: "Physical AI", text: "World models, digital twins, simulation, robotics and autonomous systems. How do machines learn, predict and act reliably in the physical world?" }
];

export default function CoreQuestions() {
  return (
    <section id="topics" className="py-20 px-4 sm:px-8 relative scroll-mt-20">
      {/* Yellow tape divider */}
      <div className="absolute top-0 left-0 right-0 overflow-hidden">
        <TornPaper variant="both" bgColor="#F1C40F" className="h-3 w-[105%] -ml-[2.5%]" rotate={0.3} />
      </div>

      <div className="max-w-6xl mx-auto pt-8">
        {/* Section header */}
        <div className="mb-16">
          <TornPaper 
            variant="both" 
            bgColor="#FFFFFF" 
            className="inline-block"
            rotate={-0.8}
          >
            <h2 className="px-8 py-5 text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">
              Three Areas. One Conversation.
            </h2>
          </TornPaper>
        </div>

        {/* Questions list */}
        <ul className="grid md:grid-cols-3 gap-6 mb-12">
          {questions.map((question, index) => (
            <li key={index} className="bg-white border-t-4 border-[#F1C40F] p-6 sm:p-8">
              <div>
                <h3 className="text-2xl font-black text-[#111111] mb-4">
                  {question.category}
                </h3>
                <p className="text-base text-[#333333] leading-relaxed">
                  {question.text}
                </p>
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
