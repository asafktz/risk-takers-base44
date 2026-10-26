import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const questions = [
  ['Build', 'What makes a world model useful, not just convincing?'],
  ['Deploy', 'How do digital twins and simulation translate into reliable real-world behavior?'],
  ['Invest', 'Where will durable businesses emerge across models, data and applications?'],
];

export default function WorldModelsSeries() {
  return (
    <section id="world-models" aria-labelledby="world-models-title" className="bg-[#E7EFEC] px-4 sm:px-8 py-16 sm:py-20 scroll-mt-20">
      <div className="max-w-6xl mx-auto">
        <p className="text-sm font-bold text-[#246451] uppercase mb-4">Next in focus / Series in development</p>
        <h2 id="world-models-title" className="text-3xl sm:text-4xl font-black text-[#111111] mb-4 max-w-3xl leading-tight">
          World Models: What Works Beyond the Demo?
        </h2>
        <p className="text-lg text-[#333333] leading-relaxed max-w-3xl mb-10">
          We are developing a series of interviews and live conversations with people building world models,
          creating digital twins, deploying robotics and autonomous systems, and investing in physical AI.
          The question: what does it take to make these systems useful outside the lab?
        </p>
        <div className="grid md:grid-cols-3 gap-8 border-y border-[#B9CEC5] py-8 mb-8">
          {questions.map(([label, question]) => (
            <div key={label}>
              <h3 className="text-sm uppercase font-black text-[#246451] mb-3">{label}</h3>
              <p className="text-lg font-semibold leading-relaxed text-[#111111]">{question}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:justify-between">
          <p className="text-sm text-[#46574F]">Guest conversations are being shaped. Speakers and dates are not yet announced.</p>
          <Link to="/apply" className="inline-flex items-center gap-2 font-bold text-[#174C3C] underline underline-offset-4 shrink-0">
            Bring your perspective <ArrowUpRight aria-hidden="true" className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
