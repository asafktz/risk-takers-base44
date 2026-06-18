import React from 'react';
import TornPaper from '../TornPaper';
import { Calendar, Clock, Radio } from 'lucide-react';

/**
 * FeaturedShow — a native Risk Takers section that hosts a live Showrunner
 * event (registration -> live -> replay) plus an inline signup form, styled to
 * match the rest of the site (torn-paper headers, #1F1F1F borders, red accent).
 *
 * Showrunner app:  https://webinar-show.vercel.app
 * Event slug:      building-resilient-systems-insig-s1pc
 *   ("Unpopular Opinion: Using AI to Cut Headcount Is Playing Small")
 *
 * Tracking: the first-party sr.js pixel is loaded site-wide from index.html.
 * sr.js installs its own (origin-verified) message listener, so when the signup
 * widget posts { __srIdentify: email } from the Showrunner origin on
 * registration, the visitor's on-site journey is automatically attributed —
 * no extra wiring needed here.
 */

const SHOWRUNNER_ORIGIN = 'https://webinar-show.vercel.app';
const EVENT_SLUG = 'building-resilient-systems-insig-s1pc';

const IFRAME_STYLE = { border: 0, borderRadius: 12 };

export default function FeaturedShow() {
  return (
    <section id="featured-show" className="py-20 px-4 sm:px-8 bg-[#F4F2ED]">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="mb-10 flex flex-wrap items-center gap-4">
          <TornPaper variant="both" bgColor="#C0392B" className="inline-block" rotate={-0.5}>
            <h2 className="px-8 py-5 text-2xl sm:text-3xl font-black text-white tracking-tight uppercase">
              Featured Show
            </h2>
          </TornPaper>
          <span className="inline-flex items-center gap-2 bg-[#1F1F1F] text-[#F1C40F] text-xs font-black tracking-[0.2em] uppercase px-3 py-2">
            <Radio className="w-3.5 h-3.5" />
            Live on Showrunner
          </span>
        </div>

        {/* Title + meta */}
        <div className="mb-10 max-w-3xl">
          <h3 className="text-3xl sm:text-4xl font-black text-[#111111] leading-tight mb-4">
            Unpopular Opinion:{' '}
            <span className="text-[#C0392B]">Using AI to Cut Headcount Is Playing Small.</span>
          </h3>
          <p className="text-lg text-[#333333] leading-relaxed mb-5">
            Everyone&apos;s racing to use AI to shrink teams. The bigger move is using it to do
            things you simply couldn&apos;t before. A candid Risk Takers session on where AI
            actually creates leverage — and where cutting headcount quietly costs you.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[#111111]">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#C0392B]" />
              <span className="font-bold">Monday, July 6, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#C0392B]" />
              <span className="font-bold">2:00 PM UTC · 45 min</span>
            </div>
          </div>
        </div>

        {/* Embed grid: live show experience + inline signup */}
        <div className="grid lg:grid-cols-3 gap-8 items-start">
          {/* Full event experience (registration -> live -> replay) */}
          <div className="lg:col-span-2">
            <div className="border-4 border-[#1F1F1F] bg-[#1F1F1F] p-2 shadow-2xl">
              <iframe
                title="Risk Takers — Unpopular Opinion: Using AI to Cut Headcount Is Playing Small"
                src={`${SHOWRUNNER_ORIGIN}/embed/${EVENT_SLUG}`}
                width="100%"
                height="600"
                frameBorder="0"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                style={IFRAME_STYLE}
              />
            </div>
          </div>

          {/* Inline signup form (sticky on desktop) */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-8">
              <div className="border-4 border-[#1F1F1F] bg-white shadow-2xl">
                <div className="bg-[#1F1F1F] px-5 py-3">
                  <p className="text-white font-black text-sm tracking-wide uppercase">
                    Save your seat
                  </p>
                  <p className="text-[#AAAAAA] text-xs">Free · live + replay</p>
                </div>
                <iframe
                  title="Register — Unpopular Opinion: Using AI to Cut Headcount Is Playing Small"
                  src={`${SHOWRUNNER_ORIGIN}/widget/${EVENT_SLUG}`}
                  width="100%"
                  height="360"
                  frameBorder="0"
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  style={IFRAME_STYLE}
                />
              </div>
              <p className="mt-3 text-xs text-[#666666] text-center">
                Powered by Showrunner — you&apos;ll get a confirmation email with your join link.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
