import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bot,
  BrainCircuit,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Loader2,
  LockKeyhole,
  Mail,
  Network,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Zap
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Link } from 'react-router-dom';
import { setSEO, organizationJsonLd, absoluteUrl } from '@/lib/seo';
import { isBusinessEmail } from '@/lib/email';
import { EVENT } from '@/lib/event';

const eventJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: 'Risk Takers: The AI Defense Stack',
  description:
    'A live demo forum for 4-5 cybersecurity startups, senior security judges, and invited security teams looking at defenses for AI-speed attacks.',
  startDate: EVENT.startISO,
  endDate: EVENT.endISO,
  eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
  eventStatus: 'https://schema.org/EventScheduled',
  organizer: {
    '@type': 'Organization',
    name: 'Risk Takers',
    url: 'https://risktakers.show'
  },
  url: absoluteUrl('/AIDefenseStack')
};

const roomLanes = [
  {
    title: 'Vendors',
    icon: ShieldCheck,
    promise: '4-5 handpicked cybersecurity startups get a clear category slot and focused demo attention.',
    proof: 'Built for founders and CEOs with real AI-defense relevance, not generic sponsor noise.'
  },
  {
    title: 'Judges',
    icon: ClipboardCheck,
    promise: 'Senior CISOs and security operators are invited to challenge, compare, and sharpen the room.',
    proof: 'Judge announcements happen only after confirmations, so the signal stays credible.'
  },
  {
    title: 'Security teams',
    icon: Users,
    promise: 'Invited security leaders see a curated shortlist instead of another crowded vendor webinar.',
    proof: 'The invite path is selective: role fit, category relevance, and practical security ownership.'
  }
];

const categories = [
  { name: 'Agentic security', icon: Bot, detail: 'Control planes, guardrails, and monitoring for autonomous AI systems.' },
  { name: 'Identity defense', icon: LockKeyhole, detail: 'Access, privilege, non-human identity, and governance under AI pressure.' },
  { name: 'AppSec, API, WAF', icon: Network, detail: 'Protection for apps, APIs, workloads, and exposed attack paths.' },
  { name: 'Endpoint and browser', icon: Eye, detail: 'Defense where users, devices, browsers, and AI workflows collide.' },
  { name: 'Data and posture', icon: Building2, detail: 'Risk visibility, sensitive data control, and prioritized remediation.' },
  { name: 'SecOps automation', icon: BrainCircuit, detail: 'Detection, triage, response, and decision support at machine speed.' }
];

const judgeSlots = [
  { slot: 'Judge 01', lens: 'Enterprise CISO', detail: 'Name masked until confirmed.' },
  { slot: 'Judge 02', lens: 'AI security leader', detail: 'Name masked until confirmed.' },
  { slot: 'Judge 03', lens: 'Security operator', detail: 'Name masked until confirmed.' },
  { slot: 'Judge 04', lens: 'Wildcard expert seat', detail: 'Held for the strongest confirmed fit.' }
];

const vendorSlots = [
  'Agentic security',
  'Identity defense',
  'AppSec, API, or WAF',
  'Endpoint or browser defense',
  'SecOps automation'
];

const formatSteps = [
  ['Opening thesis', 'Why AI-speed attacks change what security teams need from the stack.'],
  ['Founder demos', '8-10 minute demos from selected companies, each with a clear category role.'],
  ['Judge Q&A', 'Senior security judges pressure-test what is real, what is missing, and what security teams should take seriously.'],
  ['Security-team follow-up', 'Opt-in introductions and qualified follow-up routed after the event.']
];

const faqs = [
  ['Is this a webinar?', 'No. It is a curated demo forum with judge Q&A, invited security-team attendance, and structured follow-up.'],
  ['Who should apply as a vendor?', 'Cybersecurity startups with a clear role in the AI-defense stack: agentic security, identity, AppSec/API, endpoint, data, human-layer defense, or SecOps automation.'],
  ['Are judges confirmed?', 'Judge seats are shown as masked placeholders until each person explicitly confirms. Judges are invited directly by Risk Takers.'],
  ['What does participation cost?', 'Vendor participation is planned at $5,000 plus a 5% success fee on qualifying event-generated first-year net-new customer revenue, subject to final order-form approval.'],
  ['Can security teams attend?', 'Yes, by invite or request. The room is curated for security leaders, operators, and relevant investors with category fit.']
];

const initialForm = {
  name: '',
  email: '',
  company: '',
  title: '',
  linkedin: '',
  role: 'security_team',
  category: '',
  message: ''
};

// Vendors apply on the dedicated /vendors page, so they're not an inline option here.
const roleOptions = [
  { value: 'security_team', label: 'Security team', description: 'I want an invite.' },
  { value: 'partner', label: 'Partner', description: 'I can help the room.' }
];

function scrollToForm() {
  document.getElementById('ai-defense-stack-apply')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function scrollToFormat() {
  document.getElementById('ai-defense-stack-format')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function RoleSelector({ value, onChange, compact = false }) {
  return (
    <RadioGroup value={value} onValueChange={onChange} className={compact ? 'grid gap-2 sm:grid-cols-3' : 'grid gap-3 sm:grid-cols-3'}>
      {roleOptions.map((option) => (
        <Label
          key={option.value}
          htmlFor={`role-${compact ? 'hero' : 'form'}-${option.value}`}
          className={`cursor-pointer border-2 p-3 transition-colors ${
            value === option.value
              ? 'border-[#C0392B] bg-[#C0392B] text-white'
              : 'border-[#1F1F1F] bg-white text-[#111111] hover:bg-[#F4F2ED]'
          }`}
        >
          <span className="flex items-center gap-2">
            <RadioGroupItem
              id={`role-${compact ? 'hero' : 'form'}-${option.value}`}
              value={option.value}
              className={value === option.value ? 'border-white text-white' : 'border-[#1F1F1F] text-[#1F1F1F]'}
            />
            <span className="text-sm font-black uppercase">{option.label}</span>
          </span>
          {!compact && <span className="mt-2 block text-xs font-semibold leading-5 opacity-80">{option.description}</span>}
        </Label>
      ))}
    </RadioGroup>
  );
}

export default function AIDefenseStack() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const ctaLabel = useMemo(() => {
    if (form.role === 'partner') return 'Start partner conversation';
    return 'Request invite';
  }, [form.role]);

  useEffect(() => {
    setSEO({
      title: 'The AI Defense Stack',
      description:
        'Risk Takers: The AI Defense Stack is a live demo forum for handpicked cybersecurity startups, senior security judges, and invited security teams.',
      path: '/AIDefenseStack',
      jsonLd: [organizationJsonLd, eventJsonLd]
    });
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isBusinessEmail(form.email)) {
      setError('Please use your work email. Free inboxes like Gmail, Outlook, or Yahoo are not accepted.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const { data } = await base44.functions.invoke('submitAIDefenseStackLead', {
        name: form.name,
        email: form.email,
        company: form.company,
        title: form.title,
        linkedin: form.linkedin,
        role: form.role,
        category: form.category,
        message: form.message
      });
      if (data?.error) {
        throw new Error(data.error);
      }
      setSubmitted(true);
      setForm(initialForm);
    } catch (submitError) {
      setError('Something went wrong. Please email hello@risktakers.live and mention The AI Defense Stack.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F4F2ED] text-[#151515]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        .ai-defense-page * { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
        .ai-defense-page ::selection { background: #F1C40F; color: #111111; }
      `}</style>

      <div className="ai-defense-page">
        <section className="bg-[#1F1F1F] text-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-12 sm:px-8 lg:grid-cols-[0.9fr_0.95fr] lg:gap-24 lg:py-16 xl:gap-28">
            <div className="flex min-w-0 max-w-[calc(100vw-2rem)] flex-col justify-center sm:max-w-none lg:max-w-[560px]">
              <h1 className="text-[2.85rem] font-black uppercase leading-[0.9] tracking-tight sm:text-6xl lg:text-[4.4rem]">
                <span className="block">Demo day for</span>
                <span className="block">AI security</span>
                <span className="block">startups</span>
              </h1>
              <p className="mt-7 max-w-2xl break-words text-lg font-extrabold leading-tight text-[#F1C40F] sm:text-2xl">
                4-5 handpicked vendors. Senior security judges. Invited security teams from top cyber markets.
              </p>
              <p className="mt-3 max-w-2xl text-base font-black uppercase tracking-wide text-white sm:text-lg">
                {EVENT.dateLabel} · {EVENT.timeShort}
              </p>
              <p className="mt-6 max-w-2xl text-base leading-7 text-[#E8E6E1] sm:text-lg sm:leading-8">
                Risk Takers is curating a focused room for security teams that need better defenses against AI-speed attacks.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/vendors" className="inline-flex h-12 items-center justify-center gap-2 rounded-none bg-[#F1C40F] px-6 text-sm font-black uppercase tracking-wide text-[#111111] hover:bg-[#d9b00e]">
                  Apply as vendor
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Button onClick={scrollToFormat} variant="outline" className="h-12 rounded-none border-2 border-white bg-transparent px-6 text-sm font-black uppercase tracking-wide text-white hover:bg-white hover:text-[#111111]">
                  See the format
                </Button>
              </div>
              <div className="mt-9 grid max-w-2xl grid-cols-3 overflow-hidden border-y border-white/16 py-5 text-sm">
                <div>
                  <strong className="block text-xl font-black text-white sm:text-2xl">4-5</strong>
                  <span className="text-[#CFCBC2]">vendor slots</span>
                </div>
                <div className="border-x border-white/16 px-4">
                  <strong className="block text-xl font-black text-white sm:text-2xl">3-4</strong>
                  <span className="text-[#CFCBC2]">judge seats</span>
                </div>
                <div className="min-w-0 pl-4">
                  <strong className="block text-xl font-black text-white sm:text-2xl">Sep 1</strong>
                  <span className="text-[#CFCBC2]">2026</span>
                </div>
              </div>
            </div>

            <div className="min-w-0 max-w-[calc(100vw-2rem)] sm:max-w-none lg:w-full lg:max-w-[560px] lg:justify-self-end">
              <div className="border-4 border-[#F1C40F] bg-white p-5 text-[#111111] shadow-[10px_10px_0_rgba(0,0,0,0.35)] sm:p-7">
                {submitted ? (
                  <div className="flex min-h-[390px] flex-col items-center justify-center text-center">
                    <CheckCircle2 className="h-16 w-16 text-green-600" />
                    <h2 className="mt-5 text-3xl font-black uppercase">You are on the list</h2>
                    <p className="mt-3 max-w-md text-base leading-7 text-[#55504A]">
                      We will review fit and send the right next step.
                    </p>
                    <Button onClick={() => setSubmitted(false)} className="mt-7 rounded-none bg-[#1F1F1F] px-5 font-black uppercase text-white hover:bg-[#333333]">
                      Add another person
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <h2 className="text-2xl font-black uppercase leading-none sm:text-3xl">Request an invite</h2>
                      <p className="mt-2 text-sm font-semibold leading-6 text-[#55504A]">
                        Security teams and partners — pick your path below. Vendors: <Link to="/vendors" className="font-black text-[#C0392B] underline">apply for a demo slot</Link>. Judges are handpicked.
                      </p>
                    </div>

                    <RoleSelector value={form.role} onChange={(role) => setForm({ ...form, role })} compact />

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="hero-name" className="font-black uppercase tracking-wide">Name *</Label>
                        <Input id="hero-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required className="mt-2 rounded-none border-2 border-[#1F1F1F]" />
                      </div>
                      <div>
                        <Label htmlFor="hero-email" className="font-black uppercase tracking-wide">Email *</Label>
                        <Input id="hero-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required className="mt-2 rounded-none border-2 border-[#1F1F1F]" />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="hero-company" className="font-black uppercase tracking-wide">Company *</Label>
                      <Input id="hero-company" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} required className="mt-2 rounded-none border-2 border-[#1F1F1F]" />
                    </div>

                    <div>
                      <Label htmlFor="hero-message" className="font-black uppercase tracking-wide">One-line context</Label>
                      <Input id="hero-message" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="What should we know?" className="mt-2 rounded-none border-2 border-[#1F1F1F]" />
                    </div>

                    {error && <p className="border-2 border-[#C0392B] bg-red-50 p-3 text-sm font-bold text-[#C0392B]">{error}</p>}

                    <Button type="submit" disabled={submitting} className="h-12 w-full rounded-none bg-[#C0392B] text-sm font-black uppercase tracking-wide text-white hover:bg-[#9f2f24]">
                      {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending</> : <>{ctaLabel}<Mail className="h-4 w-4" /></>}
                    </Button>
                    <p className="text-xs font-semibold leading-5 text-[#6D665B]">
                      No guarantees, no spam. We review fit before follow-up.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="border-b-4 border-[#1F1F1F] bg-[#F1C40F]">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-7 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
            <h2 className="text-3xl font-black uppercase leading-none tracking-tight text-[#111111]">Why now</h2>
            <p className="text-lg font-semibold leading-8 text-[#1F1F1F]">
              AI is shrinking the time between reconnaissance, payload generation, social engineering, exploitation, and response. The old security-stack conversation is too slow. This room is being built to ask what actually helps when attackers move at automation speed.
            </p>
          </div>
        </section>

        <section className="bg-[#F4F2ED] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr]">
              <div>
                <h2 className="text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">
                  Build the room all at once
                </h2>
                <p className="mt-5 text-lg leading-8 text-[#49443D]">
                  This only works if all three sides move together. Vendors need to know serious judges and security teams are being invited. Judges need to know the companies will be worth their time. Security teams need a short list, not another vendor circus.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {roomLanes.map(({ title, icon: Icon, promise, proof }) => (
                  <article key={title} className="border-2 border-[#1F1F1F] bg-white p-5 shadow-[6px_6px_0_#1F1F1F]">
                    <Icon className="h-8 w-8 text-[#C0392B]" />
                    <h3 className="mt-5 text-2xl font-black uppercase">{title}</h3>
                    <p className="mt-4 text-sm font-semibold leading-6 text-[#2B2B2B]">{promise}</p>
                    <p className="mt-4 border-t border-[#E5E0D7] pt-4 text-xs font-bold uppercase leading-5 tracking-wide text-[#6D665B]">{proof}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#111111] py-16 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">Demo categories</h2>
                <p className="mt-4 max-w-2xl text-lg leading-8 text-[#D9D4CA]">
                  Each vendor needs a category role. We are curating the stack so security teams can compare how different controls respond to AI-speed risk.
                </p>
              </div>
              <Link to="/vendors" className="inline-flex h-11 items-center justify-center rounded-none bg-[#F1C40F] px-5 text-sm font-black uppercase text-[#111111] hover:bg-[#d9b00e]">
                Apply for a slot
              </Link>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {categories.map(({ name, icon: Icon, detail }) => (
                <article key={name} className="border border-white/14 bg-white/[0.035] p-5">
                  <Icon className="h-7 w-7 text-[#F1C40F]" />
                  <h3 className="mt-5 text-xl font-black">{name}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#CFCBC2]">{detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="ai-defense-stack-format" className="bg-white py-16">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-8 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <h2 className="text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">The format</h2>
              <p className="mt-5 text-lg leading-8 text-[#49443D]">
                The event is designed for fast comparison and real pressure-testing. No long sponsor monologues, no vague future-of-AI panel, no crowded expo floor.
              </p>
            </div>
            <div className="border-l-4 border-[#1F1F1F]">
              {formatSteps.map(([title, description], index) => (
                <div key={title} className="grid gap-4 border-b border-[#E5E0D7] px-6 py-5 sm:grid-cols-[96px_1fr]">
                  <span className="text-sm font-black uppercase tracking-[0.16em] text-[#C0392B]">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="text-2xl font-black">{title}</h3>
                    <p className="mt-2 text-base leading-7 text-[#55504A]">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#E8E6E1] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.18em] text-[#C0392B]">Lineup</p>
                <h2 className="mt-3 text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">Being revealed</h2>
              </div>
              <p className="max-w-2xl text-lg font-semibold leading-8 text-[#49443D]">
                The host is set. Judges are being handpicked. Vendor slots stay masked until each company is selected.
              </p>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-[0.72fr_1.28fr]">
              <article className="min-w-0 border-4 border-[#1F1F1F] bg-[#1F1F1F] p-6 text-white shadow-[8px_8px_0_#C0392B] sm:p-7">
                <Sparkles className="h-9 w-9 text-[#F1C40F]" />
                <p className="mt-7 text-sm font-black uppercase tracking-[0.18em] text-[#F1C40F]">Host</p>
                <h3 className="mt-3 break-words text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">Asaf Katz</h3>
                <p className="mt-4 text-lg font-bold leading-7 text-white">Risk Takers</p>
                <p className="mt-5 text-base leading-7 text-[#D9D4CA]">
                  Curating the room, moderating the pressure-test, and routing the right follow-up after the demos.
                </p>
              </article>

              <div className="grid gap-5">
                <div>
                  <div className="mb-4 flex items-center gap-3">
                    <ClipboardCheck className="h-7 w-7 text-[#C0392B]" />
                    <h3 className="text-2xl font-black uppercase leading-none">Judges to be revealed</h3>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {judgeSlots.map(({ slot, lens, detail }) => (
                      <article key={slot} className="min-w-0 border-2 border-[#1F1F1F] bg-white p-5 shadow-[5px_5px_0_#1F1F1F]">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#C0392B]">{slot}</p>
                            <h4 className="mt-3 text-xl font-black uppercase leading-tight">{lens}</h4>
                          </div>
                          <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center border-2 border-[#1F1F1F] bg-[#F4F2ED] text-lg font-black">
                            ??
                          </span>
                        </div>
                        <p className="mt-4 text-sm font-semibold leading-6 text-[#55504A]">{detail}</p>
                      </article>
                    ))}
                  </div>
                </div>

                <div className="pt-3">
                  <div className="mb-4 flex items-center gap-3">
                    <Target className="h-7 w-7 text-[#C0392B]" />
                    <h3 className="text-2xl font-black uppercase leading-none">Vendors to be revealed</h3>
                  </div>
                  <div className="grid gap-3">
                    {vendorSlots.map((slot, index) => (
                      <article key={slot} className="grid min-w-0 gap-3 border-2 border-[#1F1F1F] bg-[#F1C40F] p-4 text-[#111111] sm:grid-cols-[92px_1fr_auto] sm:items-center">
                        <p className="text-xs font-black uppercase tracking-[0.16em]">Vendor {String(index + 1).padStart(2, '0')}</p>
                        <h4 className="text-lg font-black uppercase leading-tight">{slot}</h4>
                        <p className="text-sm font-bold leading-6 text-[#49443D]">Company to be revealed</p>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="ai-defense-stack-apply" className="bg-[#1F1F1F] py-16 text-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-8 lg:grid-cols-[0.82fr_1.18fr]">
            <div>
              <h2 className="text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">Request access</h2>
              <p className="mt-5 text-lg leading-8 text-[#D9D4CA]">
                Tell us which side of the room you belong in. Security teams and partners use this form. Vendors apply on the <Link to="/vendors" className="font-black text-[#F1C40F] underline">vendor application</Link>. Judges are invited directly.
              </p>
              <div className="mt-8 space-y-4 text-sm font-semibold text-[#E8E6E1]">
                <p className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#F1C40F]" /> Vendors apply for a demo slot and get the participation brief if there's a fit.</p>
                <p className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#F1C40F]" /> Security teams get the invite path and category shortlist as it forms.</p>
                <p className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#F1C40F]" /> Judges are selected and invited directly by Risk Takers.</p>
              </div>
            </div>

            <div className="border-4 border-[#F1C40F] bg-white p-5 text-[#111111] sm:p-7">
              {submitted ? (
                <div className="flex min-h-[430px] flex-col items-center justify-center text-center">
                  <CheckCircle2 className="h-16 w-16 text-green-600" />
                  <h3 className="mt-5 text-3xl font-black uppercase">Request received</h3>
                  <p className="mt-3 max-w-md text-base leading-7 text-[#55504A]">
                    Thanks. We will review the fit and follow up with the right brief or invite path.
                  </p>
                  <Button onClick={() => setSubmitted(false)} className="mt-7 rounded-none bg-[#1F1F1F] px-5 font-black uppercase text-white hover:bg-[#333333]">
                    Submit another request
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="name" className="font-black uppercase tracking-wide">Name *</Label>
                      <Input id="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required className="mt-2 rounded-none border-2 border-[#1F1F1F]" />
                    </div>
                    <div>
                      <Label htmlFor="email" className="font-black uppercase tracking-wide">Email *</Label>
                      <Input id="email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required className="mt-2 rounded-none border-2 border-[#1F1F1F]" />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="company" className="font-black uppercase tracking-wide">Company *</Label>
                      <Input id="company" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} required className="mt-2 rounded-none border-2 border-[#1F1F1F]" />
                    </div>
                    <div>
                      <Label htmlFor="title" className="font-black uppercase tracking-wide">Title</Label>
                      <Input id="title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="mt-2 rounded-none border-2 border-[#1F1F1F]" />
                    </div>
                  </div>
                  <div>
                    <Label className="font-black uppercase tracking-wide">I am a *</Label>
                    <div className="mt-2">
                      <RoleSelector value={form.role} onChange={(role) => setForm({ ...form, role })} />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="category" className="font-black uppercase tracking-wide">Category</Label>
                      <Input id="category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} placeholder="Identity, AppSec, AI agents..." className="mt-2 rounded-none border-2 border-[#1F1F1F]" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="linkedin" className="font-black uppercase tracking-wide">LinkedIn URL</Label>
                    <Input id="linkedin" type="url" value={form.linkedin} onChange={(event) => setForm({ ...form, linkedin: event.target.value })} placeholder="https://linkedin.com/in/..." className="mt-2 rounded-none border-2 border-[#1F1F1F]" />
                  </div>
                  <div>
                    <Label htmlFor="message" className="font-black uppercase tracking-wide">What should we know?</Label>
                    <Textarea id="message" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} rows={5} className="mt-2 rounded-none border-2 border-[#1F1F1F]" />
                  </div>

                  {error && <p className="border-2 border-[#C0392B] bg-red-50 p-3 text-sm font-bold text-[#C0392B]">{error}</p>}

                  <Button type="submit" disabled={submitting} className="h-12 w-full rounded-none bg-[#C0392B] text-sm font-black uppercase tracking-wide text-white hover:bg-[#9f2f24]">
                    {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending</> : <>{ctaLabel}<Mail className="h-4 w-4" /></>}
                  </Button>
                  <p className="text-xs font-semibold leading-5 text-[#6D665B]">
                    Submission does not guarantee acceptance, attendance, judge participation, or vendor selection. We review fit before follow-up.
                  </p>
                </form>
              )}
            </div>
          </div>
        </section>

        <section className="bg-[#F4F2ED] py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-8">
            <h2 className="text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">FAQ</h2>
            <div className="mt-8 divide-y-2 divide-[#1F1F1F] border-y-2 border-[#1F1F1F]">
              {faqs.map(([question, answer]) => (
                <div key={question} className="grid gap-3 py-6 md:grid-cols-[0.42fr_0.58fr]">
                  <h3 className="text-xl font-black">{question}</h3>
                  <p className="text-base leading-7 text-[#49443D]">{answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#C0392B] px-4 py-12 text-white sm:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-3xl font-black uppercase leading-none tracking-tight">Get in before the room is set.</h2>
              <p className="mt-3 max-w-2xl text-base font-semibold leading-7 text-white/88">
                Vendors, judges, and security teams are being assembled in parallel. The best fit gets reviewed first.
              </p>
            </div>
            <Button onClick={scrollToForm} className="h-12 rounded-none bg-[#F1C40F] px-6 text-sm font-black uppercase text-[#111111] hover:bg-[#d9b00e]">
              Request access
              <Zap className="h-4 w-4" />
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
