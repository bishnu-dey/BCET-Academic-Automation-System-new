import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogIn, ArrowUpRight } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../../context/AuthContext';

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin/dashboard';
    if (user.role === 'FACULTY') return '/faculty/dashboard';
    return '/student/dashboard';
  };

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Features', href: '#features' },
    { label: 'Portals', href: '#portals' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-bcet-border shadow-sm'
          : 'bg-white border-b border-bcet-border/80'
      }`}
    >
      {/* Fine gold top institutional hairline */}
      <div className="h-[3px] w-full bg-bcet-forest flex">
        <div className="h-full w-1/3 bg-bcet-gold" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[76px] gap-4">
          {/* Left: BCET-inspired logo + College name + subtitle */}
          <Link to="/" className="min-w-0 flex-shrink focus:outline-none">
            <Logo size="md" />
          </Link>

          {/* Right: Nav links + Login */}
          <div className="hidden lg:flex items-center gap-7 flex-shrink-0">
            <nav className="flex items-center gap-6" aria-label="Primary navigation">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="relative text-[13px] font-medium text-bcet-charcoal/80 hover:text-bcet-forest transition-colors py-1 group whitespace-nowrap"
                >
                  {link.label}
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-bcet-gold scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-200" />
                </a>
              ))}
            </nav>

            <div className="h-5 w-px bg-bcet-border" />

            {user ? (
              <button
                type="button"
                onClick={() => navigate(getDashboardPath())}
                className="inline-flex items-center gap-2 bg-bcet-forest hover:bg-bcet-forestDark text-white px-5 py-2.5 rounded-lg text-[13px] font-semibold transition-all duration-200 whitespace-nowrap"
              >
                Dashboard
                <ArrowUpRight className="w-4 h-4 text-bcet-gold" />
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-bcet-gold hover:bg-bcet-goldDark text-bcet-forestDark px-5 py-2.5 rounded-lg text-[13px] font-semibold transition-all duration-200 whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                Login
              </Link>
            )}
          </div>

          {/* Mobile & Tablet menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-bcet-border text-bcet-forest hover:bg-bcet-ivory transition-colors flex-shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-bcet-border bg-white animate-slide-down">
          <div className="px-4 py-4 space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3.5 py-2.5 rounded-lg text-sm font-medium text-bcet-charcoal hover:bg-bcet-ivory hover:text-bcet-forest transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3 mt-2 border-t border-bcet-border">
              <Link
                to={getDashboardPath()}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 bg-bcet-forest hover:bg-bcet-forestDark text-white px-4 py-3 rounded-lg text-sm font-semibold transition-colors"
              >
                <LogIn className="w-4 h-4 text-bcet-gold" />
                {user ? 'Go to Dashboard' : 'Student / Faculty Login'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
