import React, { useEffect } from 'react';
import { ArrowRight, Building2, Mic2, ShieldCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { setSEO } from '@/lib/seo';

const companies = [
  '"KUMAGAI GUMI CO., LTD."',
  '(PLEASC) Panchyrz Lukas Enterprise Architecture and Security Consulting',
  'A & M Strategies',
  'A Labs',
  'Abbott',
  'Accel Entertainment',
  'Advance Auto Parts',
  'Agentic Highway',
  'AIRRIVED',
  'Akamai Technologies',
  'Allianz Technology',
  'AllOutScale',
  'Alvarez & Marsal',
  'Amazon Energy',
  'Anaconda, Inc.',
  'Andreessen Horowitz',
  'Ankura',
  'Apex Systems',
  'Applied Dynamics International',
  'Armor Defense Inc.',
  'Arrakis Security',
  'AssuranceGrid',
  'Automatic Infotech',
  'AVEVA',
  'Axari',
  'Azm Solutions',
  'BDO Israel',
  'Beth Israel Deaconess Medical Center',
  'Better Infotech Solutions',
  'BeyondTrust',
  'Black Diamond',
  'Black Duck',
  'Blacklist Security',
  'boost.ai',
  'BouraCyber Solutions',
  'BridgePay Enterprise and Technologies',
  'Bunker Hill CC',
  'Bytoid Inc.',
  'CACI International Inc',
  'CaixaBank Tech',
  'Caliber.global',
  'California Miramar University',
  'Caminando por el Desierto',
  'Cargill',
  'CARTEL SOFTWARE PRIVATE LIMITED',
  'Cellebrite',
  'Central Casting',
  'Channel 1',
  'Check Point',
  'CISO ExecNet',
  'City National Bank and Trust',
  'Cloud Security Alliance',
  'Cloud Security Alliance - Colorado Chapter',
  'Cloudy_Day Cybersecurity',
  'Coeus Institute',
  'Cohesity',
  'Computacenter',
  'Connected Canadians',
  'Consulting Services',
  'COTHM INTERNATIONAL',
  'CreativeTech Solutions Incorporated',
  'Credit Acceptance',
  'CrossCountry Consulting',
  'CrowdStrike',
  'Crunchyroll',
  'Cyber Building Blocks',
  'Cyber Capital HQ',
  'Cyber Strategy Partners',
  'CyberCertain',
  'Cyberglobal Australia',
  'CyberSafe Foundation',
  'Cybervergent',
  'CybizSecurity Consulting',
  'Cynet Security',
  'Cytactic',
  'Department of Education, Western Australia',
  'deskbird',
  'Dexian',
  'DH TechSource',
  'Diamond Therapeutics',
  'Digital Media Licensing Association - DMLA',
  'Digital Trust Venture Partners',
  'Discover Financial Services',
  'Dovesafe.ai',
  'DreamyCo',
  'DronaShield Cyber Forensics Pvt Ltd',
  'EC-Council',
  'Edgewater Federal Solutions, Inc.',
  'Edysor.ai',
  'eGateway Capital',
  'Eleven Ventures',
  'Empower Her Community',
  'Erste Magyarország',
  'esentry',
  'Eventbrite',
  'Exabeam',
  'Exxeta',
  'Faculty of Computing & Data Sciences at Boston University',
  'Fasthosts',
  'FindsterAI Private Limited',
  'First Bank of Nigeria Ltd.',
  'foodNu - fridge to recipe',
  'Fortellar',
  'Freddie Mac',
  'GDPR Tech',
  'Glilot Capital',
  'Global Council for Responsible AI',
  'Global Genes',
  'Goldbelt, Incorporated',
  'Google',
  'GUAVA International',
  'GuidePoint Security',
  'Hack The Box',
  'Hacken',
  'Haleon',
  'Harris I.T. Solutions',
  'Haut Hub',
  'HRSG - Innovative Business Solutions',
  'HUB International',
  'Human In The Loop',
  'iBASEt',
  'ID Holdings Corporation',
  'Iden',
  'Index Engines',
  'Info-Tech Research Group',
  'Infocap',
  'Infocap AI',
  'InfraGard National Members Alliance (INMA)',
  'Innodata',
  'Institute for Security and Technology (IST)',
  'InterDev',
  'IntroproAI',
  'Invysta Technology Group',
  'ISPE Chesapeake Bay Area Chapter',
  'Israel Prison Service',
  'John Bryce',
  'John K Snapp',
  'KanheCalife-Comercio Geral e Prestaçao de Serviços',
  'Katilyst',
  'Kivu Consulting (a part of Quorum Cyber)',
  'Kognitive Sales Solutions',
  "L'SPACE Program",
  'L3Harris Technologies',
  'Lasell University',
  'LastPass',
  'Lightech',
  'Lockheed Martin',
  'London Mutual Credit Union',
  'LPL Financial',
  'LSports',
  'MacEwan University',
  'Marathon Petroleum Corporation',
  'Markiteq - Vesta',
  'Massachusetts Department Of Transitional Assistance',
  'Mastercard',
  'Maxis Capital',
  'MazeBolt Technologies',
  'McAfee',
  'mcrIT',
  'Merck Canada',
  'MGH & Sinai Health',
  'Microsoft',
  'MindShield',
  'MIVA OPEN UNIVERSITY',
  'MizMaa Ventures',
  'Modius',
  'monday.com',
  'Mountain Intel LLC',
  'MSU Undergraduate Research Office',
  'MSX International',
  'Murphy-Hoffman Company (MHC Kenworth)',
  'N.O. IT Strategy LLC',
  'National Arts Centre | Centre national des Arts',
  'National Assembly of Nigeria (NASS)',
  'National Pharmaceutical Regulatory Agency (NPRA)',
  'Naval Surface Warfare Center, Crane Division',
  'Netcom Cables and Network',
  'Netflix',
  'NETSCOUT',
  'NETSTONE',
  'NETWORKWALKS',
  'Neumont University',
  'Neurofive solutions',
  'New Relic, Inc.',
  'Nexus Engineering Partners',
  'NHS',
  'NiCE',
  'NightVision',
  'NINEBYTE SECURITY',
  'Northrop Grumman',
  'NROC Security',
  'Nyverra Systems LLC',
  'Núclea',
  'OASIS',
  'Office of the Massachusetts State Treasurer and Receiver General',
  'olokun',
  'Ono Academic College',
  'Oracle',
  'OUROBOROS Consulting',
  'Outbound AI',
  'Oxio Telecom',
  'Pacific Gas and Electric Company',
  'Palo Alto Networks',
  'PC Aid.help',
  'PDQ',
  'PECB',
  'Pennoni',
  'Persistent Systems',
  'Pfizer',
  'Plaza Dynamics',
  'Precision Cyber AI Advisors,LLC',
  'Product Gym by Elevate',
  'PwC',
  'PwC Israel',
  'Qarba Properties',
  'Quantum Quill Digital LLC',
  'QUEST GLOBAL DEFENCE ENGINEERING SERVICES PRIVATE LIMITED',
  'Quick Intelligence',
  'R Systems',
  'Raccoon Holding B.V.',
  'RBC',
  'Readymode',
  'RedTeam Hacker Academy',
  'Rein Security',
  'RSU Consultancy',
  'RTFM Please Ltd.',
  'SaasVista.io',
  'SAP',
  'SecLeaf',
  'Secure I.T. U.P. LLC.',
  'Sener',
  'Senior Equity Advisors Group',
  'ShadowFox',
  'Shellfinity',
  'Siemens',
  'Silverfort',
  'SimCentric Sri Lanka',
  'Skello',
  'SkyePoint Decisions, Inc.',
  'Slalom',
  'SoftwareOne',
  'Spectrum Automotive Holdings',
  'SpryPoint',
  'Startup Nation',
  'State of Colorado',
  'Stedin',
  'Storyline - Creative-Led Growth',
  'Strategy Insights',
  'Sturbucks',
  'SU "St. Kliment Ohrisdki"',
  'Syphnosys Technology Private Limited',
  'Tata Consultancy Services',
  'Team Nebula',
  'Technical Standards & Safety Authority (TSSA)',
  'Teksystems LLC and University of Vermont Health Network',
  'TELUS Global Ventures (TGV)',
  'Tenet Security',
  'The SecOps Group',
  'The Security Bulldog',
  'The University of Texas at Arlington',
  'ThinkByte LLC',
  'Thiranex',
  'ThreatLocker',
  'Tigunny',
  'TransPerfect',
  'Trekked.',
  'Triple Eye Security',
  'True Bearing Strategies',
  'TryHackMe',
  'U.S. Navy',
  'UC Berkeley School of Information',
  'UICGS / Bowhead Family of Companies',
  'UltraViolet Cyber',
  'UNAR Labs',
  'Understood.org',
  'Unity Solutions',
  'Universal Avionics',
  'Universiteit Leiden (Leiden University)',
  'University of Alberta',
  'University of Arizona',
  'University of Utah - David Eccles School of Business',
  'Unplug with Roei',
  'UrchinSec',
  'URM DevVortex Solutions',
  'Van Down Studios, LLC',
  'Veeam Software',
  'Vega',
  'Vendict',
  'VIBE Cybersecurity International LLC',
  'Voyagers Zambia Limited',
  'VPM',
  'VulnCheck',
  'Wallenius Wilhelmsen',
  'Washington Technology Solutions (WaTech)',
  'Way Security',
  'Wedgex',
  'Western Governors University / Independent Portfolio Work',
  'Whitehatians',
  'Women in CyberSecurity (WiCyS)',
  'Women4Cyber Bulgaria',
  'Workday',
  'Writeleaders Co.',
  'xenabler',
  'Xoriant',
  'yoffe.tech',
  'Zelis',
  'Zentera Systems',
  'ZERO DAY CYBER SECURITY PRIVATE LIMITED',
  'ZetaVion',
  'Zortrex'
];

const pastGuests = [
  {
    name: 'Caroline Wong',
    title: 'Chief Strategy Officer, Cobalt',
    image: '/episodes/caroline-wong.jpg',
    group: 'Risk Takers'
  },
  {
    name: 'AJ Yawn',
    title: 'Founder & CEO, ByteChek',
    image: '/episodes/aj-yawn-vendict.jpg',
    group: 'Risk Takers'
  },
  {
    name: 'Rock Lambros',
    title: 'CEO, RockCyber',
    image: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/695b5a111214c1e0b6066ef6/4b083dcf7_rocklambrose.jpg',
    group: 'Risk Takers'
  },
  {
    name: 'Ari Marzuk',
    title: 'Senior AI Security Researcher',
    image: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/695b5a111214c1e0b6066ef6/57d57f231_arimarzuk.jpg',
    group: 'Risk Takers'
  },
  {
    name: 'Phillip Miller',
    title: 'CISO, H&R Block',
    image: '/community-guests/phillip-miller.png',
    group: 'AI Defense Stack Day'
  },
  {
    name: 'Benjamin Corll',
    title: 'CISO in Residence, Zscaler',
    image: '/community-guests/benjamin-corll.png',
    group: 'AI Defense Stack Day'
  },
  {
    name: 'Merlin Namuth',
    title: 'CISO, City and County of Denver',
    image: '/community-guests/merlin-namuth.png',
    group: 'AI Defense Stack Day'
  },
  {
    name: 'Priya Mouli',
    title: 'Global Cybersecurity Executive',
    image: '/community-guests/priya-mouli.png',
    group: 'AI Defense Stack Day'
  },
  {
    name: 'Eva Benn',
    title: 'Security Leader and Educator',
    image: '/community-guests/eva-benn.png',
    group: 'AI Defense Stack Day'
  }
];

const presentingCompanies = [
  { name: 'Act Security', person: 'Jonathan Langer', logo: '/company-logos/act.png', image: '/community-guests/jonathan-langer.png' },
  { name: 'MineOS', person: 'Kobi Nissan', logo: '/company-logos/mine.png', image: '/community-guests/kobi-nissan.png' },
  { name: 'Tenet Security', person: 'Barak Sternberg', logo: '/company-logos/tenet.png', image: '/community-guests/barak-sternberg.png' },
  { name: 'Terra Security', person: 'Onn Rubin', logo: '/company-logos/terra.png', image: '/community-guests/onn-rubin.png' },
  { name: 'Way Security', person: 'Yossi Barishev', logo: '/company-logos/way.png', image: '/community-guests/yossi-barishev.png' }
];

export default function CompanyCommunity() {
  useEffect(() => {
    setSEO({
      title: 'Where Risk Takers Attendees Come From',
      description: 'Companies represented by registrants across Risk Takers events, including AI Defense Stack Day.',
      path: '/CompanyCommunity'
    });
  }, []);

  return (
    <main className="min-h-screen bg-[#F4F2ED] text-[#151515]">
      <section className="bg-[#1F1F1F] text-white">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.22em] text-[#F1C40F]">
            <Users className="h-4 w-4" aria-hidden="true" /> Risk Takers community
          </p>
          <h1 className="mt-6 max-w-4xl text-4xl font-black uppercase leading-[0.98] tracking-tight sm:text-6xl">
            Where our attendees are coming from
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[#E8E6E1]">
            A living view of organizations represented in Risk Takers registrations, including AI Defense Stack Day.
          </p>
          <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="border border-white/20 bg-white/5 px-4 py-4">
              <dt className="text-xs font-black uppercase tracking-[0.18em] text-[#F1C40F]">Companies</dt>
              <dd className="mt-2 text-3xl font-black">{companies.length}</dd>
            </div>
            <div className="border border-white/20 bg-white/5 px-4 py-4">
              <dt className="text-xs font-black uppercase tracking-[0.18em] text-[#F1C40F]">Event focus</dt>
              <dd className="mt-2 text-base font-black uppercase">AI Defense Stack Day</dd>
            </div>
            <div className="col-span-2 border border-white/20 bg-white/5 px-4 py-4 sm:col-span-1">
              <dt className="text-xs font-black uppercase tracking-[0.18em] text-[#F1C40F]">Signal</dt>
              <dd className="mt-2 text-base font-black uppercase">Registration affiliations</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20" aria-labelledby="guests-heading">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-[#C0392B]">
              <Mic2 className="h-4 w-4" aria-hidden="true" /> Past guests
            </p>
            <h2 id="guests-heading" className="mt-2 text-2xl font-black uppercase tracking-tight sm:text-3xl">
              Leaders who joined the room
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[#555]">
            Operators, researchers, CISOs, founders and educators who have appeared across Risk Takers programs.
          </p>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pastGuests.map((guest) => (
            <li key={guest.name} className="border border-[#dedbd3] bg-white">
              <div className="aspect-[5/4] overflow-hidden bg-[#111]">
                <img src={guest.image} alt={guest.name} className="h-full w-full object-cover grayscale transition duration-300 hover:grayscale-0" loading="lazy" />
              </div>
              <div className="p-4">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[#C0392B]">{guest.group}</p>
                <h3 className="mt-2 text-xl font-black leading-tight">{guest.name}</h3>
                <p className="mt-1 text-sm font-semibold leading-6 text-[#555]">{guest.title}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-[#dedbd3] bg-white" aria-labelledby="presenting-companies-heading">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-[#C0392B]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Presenting companies
              </p>
              <h2 id="presenting-companies-heading" className="mt-2 text-2xl font-black uppercase tracking-tight sm:text-3xl">
                Companies that took the stage
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-[#555]">
              Five cybersecurity companies presented their AI-era defense approach live at AI Defense Stack Day.
            </p>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {presentingCompanies.map((company) => (
              <li key={company.name} className="border border-[#dedbd3] bg-[#F4F2ED]">
                <div className="flex h-28 items-center justify-center border-b border-[#dedbd3] bg-white p-5">
                  <img src={company.logo} alt={company.name} className="max-h-16 max-w-full object-contain" loading="lazy" />
                </div>
                <div className="p-3">
                  <div className="aspect-square overflow-hidden bg-[#111]">
                    <img src={company.image} alt={company.person} className="h-full w-full object-cover grayscale transition duration-300 hover:grayscale-0" loading="lazy" />
                  </div>
                  <h3 className="mt-3 text-base font-black leading-tight">{company.name}</h3>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wide text-[#666]">{company.person}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20" aria-labelledby="companies-heading">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-[#C0392B]">
              <Building2 className="h-4 w-4" aria-hidden="true" /> Company list
            </p>
            <h2 id="companies-heading" className="mt-2 text-2xl font-black uppercase tracking-tight sm:text-3xl">
              Companies represented
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[#555]">
            These names reflect company affiliations recorded or corroborated in event registration data.
          </p>
        </div>

        <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((company) => (
            <li key={company} className="border-b border-[#dedbd3] py-2 text-sm font-semibold leading-6 text-[#242424]">
              {company}
            </li>
          ))}
        </ul>

        <aside className="mt-10 border-l-4 border-[#F1C40F] bg-white px-5 py-4 text-sm leading-6 text-[#4b4b4b]">
          Company names indicate affiliation represented in registration records. They do not imply that an organization endorsed,
          sponsored, or officially participated in an event, or that any registrant attended live.
        </aside>
        <p className="mt-4 text-xs leading-5 text-[#666]">
          Source: AI Defense Stack Day registrant company review, October 1, 2026.
        </p>
      </section>

      <section className="border-t border-[#dedbd3] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#C0392B]">Join the conversation</p>
            <p className="mt-2 text-xl font-black">Explore the AI Defense Stack series.</p>
          </div>
          <Link to="/AIDefenseStack" className="inline-flex h-12 items-center justify-center gap-2 bg-[#F1C40F] px-5 text-sm font-black uppercase tracking-wide text-[#111] hover:bg-[#dfb50f]">
            About the series <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
