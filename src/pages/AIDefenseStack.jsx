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
import { Link } from 'react-router-dom';
import { setSEO, organizationJsonLd, absoluteUrl } from '@/lib/seo';
import { isBusinessEmail } from '@/lib/email';
import { EVENT } from '@/lib/event';

const eventJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: 'Risk Takers: The AI Defense Stack',
  description:
    'A recurring live cybersecurity show where one emerging vendor demos a genuinely new AI-era security product and one senior CISO pressure-tests it on the spot, in front of a curated audience of security teams. A new show airs every two weeks, launching September 1, 2026. Hosted by Asaf Katz, Risk Takers. Vendors apply for a demo slot; security leaders request an invite to the series.',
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
    title: 'The vendor',
    icon: ShieldCheck,
    promise: 'One slot, one product, full attention. No shared stage, no panel to perform for. Just your product against a real CISO’s real questions.',
    proof: 'One company per show. If your AI-era product is genuinely new, this is the hardest, fairest demo you’ll get in front of buyers.'
  },
  {
    title: 'The CISO',
    icon: ClipboardCheck,
    promise: 'A senior security leader who has owned the budget and the breach, pressure-testing your product unscripted, live and on the record.',
    proof: 'A different CISO each show — asking exactly what they’d ask in a procurement room. One operator, one verdict the audience trusts.'
  },
  {
    title: 'Security teams',
    icon: Users,
    promise: 'Watch a real CISO interrogate a new tool before you spend a cycle on it. One new product, stripped to what it actually does — every two weeks.',
    proof: 'A curated audience of security leaders and operators. Opt-in follow-up only. No vendor spam, ever.'
  }
];

const categories = [
  { name: 'Agentic security', icon: Bot, detail: 'Controlling what autonomous agents can do before they do it.' },
  { name: 'Identity defense', icon: LockKeyhole, detail: 'Stopping the credential, the token, and the impersonation at machine speed.' },
  { name: 'AppSec, API, WAF', icon: Network, detail: 'Holding the line where the app meets the internet.' },
  { name: 'Endpoint and browser', icon: Eye, detail: 'The last mile, where the user actually clicks.' },
  { name: 'Data and posture', icon: Building2, detail: 'Knowing what you have and where it’s exposed.' },
  { name: 'SecOps automation', icon: BrainCircuit, detail: 'Closing the gap between alert and action.' }
];

const vendorSlots = [
  'Agentic security',
  'Identity defense',
  'AppSec, API, or WAF',
  'Endpoint or browser defense',
  'SecOps automation'
];

const formatSteps = [
  ['Opening thesis', 'Why AI-speed attacks change what security teams need from the stack, framed fresh for this show’s category — in plain language, before the demo starts.'],
  ['The demo', 'One founder. Eight to ten minutes. The real product doing the thing it claims to do, with a clear category role. No slideware marathon.'],
  ['The CISO cross-examination', 'One senior CISO pressure-tests what’s real, what’s missing, and whether a security team should take it seriously. On the spot. No script, no softballs. The part you came for.'],
  ['Security-team follow-up', 'Opt-in introductions and qualified follow-up, routed after the show. Only if the audience wants it.']
];

const faqs = [
  ['Is this a webinar?', 'No. It’s a recurring show. One emerging vendor demos a real product, one senior CISO pressure-tests it unscripted, and a curated security-team audience watches the scrutiny. New show every two weeks. Closer to a live stress test than a slide deck.'],
  ['Who should apply as a vendor?', 'Emerging companies with a genuinely new AI-era security product — something built for how attacks actually move now, not a rebadged legacy tool. If you can demo it live and stand behind it under a CISO’s questions, you’re who we’re looking for. One company per show, so we’re selective.'],
  ['Is the CISO confirmed?', 'A different senior CISO joins each show. We announce each name only once that person has explicitly confirmed for their show — no masked placeholder stands in for a commitment we don’t have yet.'],
  ['What does it cost to be the vendor?', 'Vendor participation is by application. We keep the commercial details to a real conversation, not a price tag on a landing page — reach out and we’ll walk you through how a slot works and whether you’re a fit. Contact us to start.'],
  ['Can security teams attend?', 'Yes — by invite or request. The audience is curated for security leaders and operators, so we keep it relevant rather than crowded. Ask for an invite and we’ll get you on the list for an upcoming show.']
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
  { value: 'partner', label: 'Partner', description: 'I can help the show.' }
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
        'Risk Takers: The AI Defense Stack is a recurring cybersecurity show. Every two weeks, one emerging vendor demos its AI-era product live and one senior CISO pressure-tests it on the spot, with a curated security-team audience watching. Launches September 1, 2026.',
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
                <span className="block">One startup.</span>
                <span className="block">One CISO.</span>
                <span className="block">Every two weeks.</span>
              </h1>
              <p className="mt-7 max-w-2xl break-words text-lg font-extrabold leading-tight text-[#F1C40F] sm:text-2xl">
                A live cybersecurity show. Every two weeks, one emerging vendor demos its AI-era product live — and one senior CISO pressure-tests it on the spot. Security teams watch the scrutiny, not the pitch.
              </p>
              <p className="mt-3 max-w-2xl text-base font-black uppercase tracking-wide text-white sm:text-lg">
                Launch show: {EVENT.dateLabel} · {EVENT.timeShort} · new show every two weeks
              </p>
              <p className="mt-6 max-w-2xl text-base leading-7 text-[#E8E6E1] sm:text-lg sm:leading-8">
                Risk Takers runs the room and keeps it honest — the question every show asks is whether a new product actually helps when attackers move at automation speed.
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
                  <strong className="block text-xl font-black text-white sm:text-2xl">1 vendor</strong>
                  <span className="text-[#CFCBC2]">per show</span>
                </div>
                <div className="border-x border-white/16 px-4">
                  <strong className="block text-xl font-black text-white sm:text-2xl">1 CISO</strong>
                  <span className="text-[#CFCBC2]">on the spot</span>
                </div>
                <div className="min-w-0 pl-4">
                  <strong className="block text-xl font-black text-white sm:text-2xl">Every 2 wks</strong>
                  <span className="text-[#CFCBC2]">new show</span>
                </div>
              </div>
            </div>

            <div id="ai-defense-stack-apply" className="min-w-0 max-w-[calc(100vw-2rem)] sm:max-w-none lg:w-full lg:max-w-[560px] lg:justify-self-end">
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
                        Security teams and partners — pick your path below. Vendors: <Link to="/vendors" className="font-black text-[#C0392B] underline">apply for a demo slot</Link>. CISOs are invited directly.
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
              AI is collapsing the time between reconnaissance, payload generation, social engineering, exploitation, and response. The old security-stack conversation moves too slow to keep up. So we built a show that runs on a schedule attackers would recognize: relentless, every two weeks. One new product. One hard conversation. The only question that matters — does this actually help when attackers move at automation speed?
            </p>
          </div>
        </section>

        <section className="bg-[#F4F2ED] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr]">
              <div>
                <h2 className="text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">
                  Who each show is for
                </h2>
                <p className="mt-5 text-lg leading-8 text-[#49443D]">
                  Every episode pulls three sides together — one vendor, one CISO, and the security teams watching. They all win in the same room, and the scrutiny is the point.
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
                  Every show has one vendor and one category. Across the series we rotate the stack on purpose, so security teams can watch how different controls hold up against AI-speed risk — one show, one category, one product at a time.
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
                Every show is built for real pressure-testing, not a pitch. No long sponsor monologues, no vague future-of-AI panel, no crowded expo floor — one product, one CISO, the truth.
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
                <p className="text-sm font-black uppercase tracking-[0.18em] text-[#C0392B]">Built show by show</p>
                <h2 className="mt-3 text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">Who’s on the show</h2>
              </div>
              <p className="max-w-2xl text-lg font-semibold leading-8 text-[#49443D]">
                The host is set. A new CISO and a new vendor are locked for each show — and a name only goes up once it’s real.
              </p>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-[0.72fr_1.28fr]">
              <article className="min-w-0 border-4 border-[#1F1F1F] bg-[#1F1F1F] p-6 text-white shadow-[8px_8px_0_#C0392B] sm:p-7">
                <Sparkles className="h-9 w-9 text-[#F1C40F]" />
                <p className="mt-7 text-sm font-black uppercase tracking-[0.18em] text-[#F1C40F]">Host</p>
                <h3 className="mt-3 break-words text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">Asaf Katz</h3>
                <p className="mt-4 text-lg font-bold leading-7 text-white">Risk Takers</p>
                <p className="mt-5 text-base leading-7 text-[#D9D4CA]">
                  He runs the room and keeps it honest — moderating the cross-examination and routing the right follow-up after each show.
                </p>
              </article>

              <div className="grid gap-5">
                <div>
                  <div className="mb-4 flex items-center gap-3">
                    <ClipboardCheck className="h-7 w-7 text-[#C0392B]" />
                    <h3 className="text-2xl font-black uppercase leading-none">The CISO — a new one every show</h3>
                  </div>
                  <p className="text-base font-semibold leading-7 text-[#49443D]">
                    A different senior CISO sits across from the vendor each show — operators who have owned the budget, run the team, and lived the breach. We confirm them one show at a time, and a name only goes up after that person explicitly signs on. No masked placeholders standing in for commitments we don’t have yet.
                  </p>
                </div>

                <div className="pt-3">
                  <div className="mb-4 flex items-center gap-3">
                    <Target className="h-7 w-7 text-[#C0392B]" />
                    <h3 className="text-2xl font-black uppercase leading-none">Upcoming shows — one vendor each</h3>
                  </div>
                  <p className="mb-4 text-base font-semibold leading-7 text-[#49443D]">
                    One emerging company per show, booked ahead across the calendar — each selected for a genuinely new AI-era product worth a CISO’s hour, and masked until the show is locked. Launch show September 1, 2026; a new vendor every two weeks after. <Link to="/vendors" className="font-black text-[#C0392B] underline">Want a slot? Apply as a vendor.</Link>
                  </p>
                  <div className="grid gap-3">
                    {vendorSlots.map((slot, index) => (
                      <article key={slot} className="grid min-w-0 gap-3 border-2 border-[#1F1F1F] bg-[#F1C40F] p-4 text-[#111111] sm:grid-cols-[92px_1fr_auto] sm:items-center">
                        <p className="text-xs font-black uppercase tracking-[0.16em]">Show {String(index + 1).padStart(2, '0')}</p>
                        <h4 className="text-lg font-black uppercase leading-tight">{slot}</h4>
                        <p className="text-sm font-bold leading-6 text-[#49443D]">Vendor to be revealed</p>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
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
              <h2 className="text-3xl font-black uppercase leading-none tracking-tight">Get on the show.</h2>
              <p className="mt-3 max-w-2xl text-base font-semibold leading-7 text-white/88">
                A new show every two weeks — one vendor to demo, one CISO to test it, security teams to watch. Built something genuinely new for the AI era? This is the one demo that matters. Premieres September 1, 2026.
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
