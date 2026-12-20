import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, ArrowUpRight } from 'lucide-react';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  return (
    <footer id="contact" className="bg-bcet-forest text-white relative overflow-hidden">
      {/* Crisp gold accent top bar */}
      <div className="h-1 w-full bg-bcet-gold" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          {/* Brand & Address */}
          <div className="md:col-span-5 space-y-5">
            <Logo light size="lg" />
            <div className="flex items-center gap-3">
              <span className="gold-rule w-10" />
              <span className="text-[11px] uppercase tracking-[0.18em] text-bcet-gold font-medium">
                Durgapur, West Bengal
              </span>
            </div>
            <p className="text-sm text-white/75 max-w-md leading-relaxed">
              One connected digital platform bringing together students, faculty, and academic
              administration across Bengal College of Engineering and Technology.
            </p>
            <div className="space-y-2.5 text-sm text-white/80 pt-1">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-bcet-gold flex-shrink-0 mt-1" />
                <address className="not-italic leading-relaxed">
                  Shahid Sukumar Banerjee Sarani,
                  <br />
                  Bidhan Nagar, Durgapur 713 212,
                  <br />
                  West Bengal, India.
                </address>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3">
            <h4 className="font-editorial text-base font-semibold text-white mb-4 flex items-center gap-2">
              <span className="w-4 h-[2px] bg-bcet-gold inline-block" />
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <a href="#home" className="hover:text-bcet-gold transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-bcet-gold transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-bcet-gold transition-colors">
                  Academic Features
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-bcet-gold transition-colors">
                  Campus Gallery
                </a>
              </li>
            </ul>
          </div>

          {/* Portals & Contact */}
          <div className="md:col-span-4">
            <h4 className="font-editorial text-base font-semibold text-white mb-4 flex items-center gap-2">
              <span className="w-4 h-[2px] bg-bcet-gold inline-block" />
              Academic Portals
            </h4>
            <ul className="space-y-2.5 text-sm text-white/75 mb-6">
              <li>
                <Link
                  to="/login?role=student"
                  className="hover:text-bcet-gold transition-colors inline-flex items-center gap-1.5"
                >
                  Student Portal <ArrowUpRight className="w-3.5 h-3.5 text-bcet-gold/70" />
                </Link>
              </li>
              <li>
                <Link
                  to="/login?role=faculty"
                  className="hover:text-bcet-gold transition-colors inline-flex items-center gap-1.5"
                >
                  Faculty Portal <ArrowUpRight className="w-3.5 h-3.5 text-bcet-gold/70" />
                </Link>
              </li>
              <li>
                <Link
                  to="/login?role=admin"
                  className="hover:text-bcet-gold transition-colors inline-flex items-center gap-1.5"
                >
                  Administration Portal <ArrowUpRight className="w-3.5 h-3.5 text-bcet-gold/70" />
                </Link>
              </li>
            </ul>

            <div className="space-y-2 text-xs text-white/70 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-bcet-gold flex-shrink-0" />
                <span>+91 (0343) 2533180 / 81</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-bcet-gold flex-shrink-0" />
                <span>support@bcet.edu.in</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p className="text-center sm:text-left">
            &copy; {new Date().getFullYear()} Bengal College of Engineering and Technology (BCET).
            All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <a href="#about" className="hover:text-bcet-gold transition-colors">
              Privacy Policy
            </a>
            <a href="#portals" className="hover:text-bcet-gold transition-colors">
              Terms of Use
            </a>
            <span className="text-bcet-gold/80">Unofficial Digital Portal Redesign</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
