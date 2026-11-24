import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const scrollLinks = [
    { label: 'World Models', href: '#world-models' },
    { label: 'Topics', href: '#topics' },
    { label: 'Episodes', href: '#episodes' },
    { label: 'Host', href: '#host' },
    { label: 'Sponsorships', href: '#sponsorships' },
  ];

  const pageLinks = [
    { label: 'AI Defense Stack', to: '/AIDefenseStack' },
    { label: 'Apply as Vendor', to: '/vendors' },
    // Hidden until episode videos are uploaded — restore to show the Previous Episodes archive.
    // { label: 'Previous Episodes', to: '/episodes' },
    { label: 'About', to: '/about' },
    { label: 'Apply as Guest', to: '/apply' },
    { label: 'Contact', to: '/contact' },
  ];

  const scrollTo = (href) => {
    setOpen(false);
    const id = href.replace('#', '');
    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: id } });
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#1F1F1F] border-b border-[#333]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between h-16">
        <Link to="/" className="flex flex-col shrink-0 text-white font-black text-lg tracking-tight hover:text-[#F1C40F] transition-colors">
          <span>RISK TAKERS</span>
          <span className="text-[10px] font-bold tracking-normal text-[#F1C40F]">AI · Cyber · Physical AI</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden 2xl:flex items-center gap-4">
          {scrollLinks.map(l => (
            <button
              key={l.label}
              onClick={() => scrollTo(l.href)}
              className="text-sm text-[#CCCCCC] hover:text-white font-medium transition-colors"
            >
              {l.label}
            </button>
          ))}
          {pageLinks.map(l => (
            <Link
              key={l.label}
              to={l.to}
              className="text-sm text-[#CCCCCC] hover:text-white font-medium transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Mobile hamburger */}
        <button aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} className="2xl:hidden text-white p-2" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="2xl:hidden bg-[#1F1F1F] border-t border-[#333] px-4 pb-4 max-h-[80vh] overflow-y-auto">
          {scrollLinks.map(l => (
            <button
              key={l.label}
              onClick={() => scrollTo(l.href)}
              className="block w-full text-left py-3 text-sm text-[#CCCCCC] hover:text-white font-medium border-b border-[#333]"
            >
              {l.label}
            </button>
          ))}
          {pageLinks.map(l => (
            <Link
              key={l.label}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block w-full text-left py-3 text-sm text-[#CCCCCC] hover:text-white font-medium border-b border-[#333] last:border-0"
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
