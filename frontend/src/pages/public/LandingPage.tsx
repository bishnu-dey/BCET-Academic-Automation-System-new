import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  CheckSquare,
  Award,
  FileText,
  Clock,
  Bell,
  BarChart3,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  BookOpen,
  Building2,
  MapPin,
  Maximize2,
  Check,
  Calendar,
} from 'lucide-react';
import { Header } from '../../components/common/Header';
import { Footer } from '../../components/common/Footer';
import { Reveal } from '../../components/common/Reveal';
import { GalleryLightbox } from '../../components/common/GalleryLightbox';
import { CAMPUS_IMAGES, HERO_SLIDES, GALLERY_PHOTOS } from '../../config/images';
import { Notice } from '../../types';
import { api } from '../../services/api';

export const LandingPage: React.FC = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);

  // Live notices from existing backend API
  useEffect(() => {
    api
      .get<{ success: boolean; data: Notice[] }>('/notices?publishedOnly=true')
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setNotices(res.data.slice(0, 3));
        }
      })
      .catch(() => {});
  }, []);

  // Subtle hero slideshow
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const nextSlide = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  const features = [
    {
      title: 'Student Management',
      desc: 'Centralized student profiles, enrollments, section allotments, and academic progression records.',
      icon: Users,
    },
    {
      title: 'Faculty Management',
      desc: 'Structured directory for designations, department rosters, and subject teaching allocations.',
      icon: GraduationCap,
    },
    {
      title: 'Smart Attendance',
      desc: 'Real-time lecture logging with automatic percentage tracking and 75% eligibility monitoring.',
      icon: CheckSquare,
    },
    {
      title: 'Examination & Results',
      desc: 'Assessment marks entry, grade computation, result publication, and printable digital scorecards.',
      icon: Award,
    },
    {
      title: 'Assignment Management',
      desc: 'Publish coursework, collect student submissions online, review work, and share graded feedback.',
      icon: FileText,
    },
    {
      title: 'Academic Timetable',
      desc: 'Clear weekly schedules mapping lecture halls, laboratory slots, subjects, and faculty routines.',
      icon: Clock,
    },
    {
      title: 'Notices & Announcements',
      desc: 'Official institutional circulars categorized by academic, examination, and campus priority.',
      icon: Bell,
    },
    {
      title: 'Academic Analytics',
      desc: 'Departmental enrollment summaries, attendance compliance ratios, and activity audit trails.',
      icon: BarChart3,
    },
  ];

  const portals = [
    {
      title: 'Student Portal',
      subtitle: 'For Enrolled Students',
      icon: BookOpen,
      accent: 'emerald',
      roleQuery: 'student',
      points: [
        'View attendance.',
        'Check examination results.',
        'Download study materials.',
        'View assignments.',
      ],
    },
    {
      title: 'Faculty Portal',
      subtitle: 'For Teaching Staff',
      icon: GraduationCap,
      accent: 'forest',
      roleQuery: 'faculty',
      points: [
        'Manage attendance.',
        'Upload study materials.',
        'Manage assignments.',
        'Enter marks.',
      ],
    },
    {
      title: 'Administration Portal',
      subtitle: 'For Academic Leadership',
      icon: ShieldCheck,
      accent: 'gold',
      roleQuery: 'admin',
      points: [
        'Manage students and faculty.',
        'Manage departments and subjects.',
        'Monitor academic activities.',
        'Generate reports.',
      ],
    },
  ];

  const steps = [
    {
      number: '01',
      title: 'Secure Login',
      desc: 'Sign in with your institutional credentials to enter the portal matched to your verified academic role.',
    },
    {
      number: '02',
      title: 'Manage Academic Activities',
      desc: 'Record attendance, distribute study notes, submit coursework, publish notices, and enter assessment marks.',
    },
    {
      number: '03',
      title: 'Monitor Academic Progress',
      desc: 'Track real-time attendance percentages, examination standing, schedules, and departmental reports in one view.',
    },
  ];

  return (
    <div id="home" className="min-h-screen flex flex-col bg-bcet-ivory text-bcet-charcoal">
      <Header />

      <main className="flex-1">
        {/* ============================================================
            B. CINEMATIC COLLEGE PHOTOGRAPHY HERO SECTION
        ============================================================ */}
        <section
          className="relative w-full min-h-[600px] sm:min-h-[640px] lg:min-h-[700px] xl:min-h-[740px] bg-bcet-forestDark flex flex-col justify-between overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          aria-label="BCET Campus Hero"
        >
          {/* Crossfading actual BCET photographs */}
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                idx === activeSlide ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
              aria-hidden={idx !== activeSlide}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                style={{ objectPosition: slide.objectPosition || 'center center' }}
                className={`w-full h-full object-cover transition-transform duration-[7000ms] ease-out ${
                  idx === activeSlide ? 'scale-[1.03]' : 'scale-100'
                }`}
              />
            </div>
          ))}

          {/* Restrained dark forest-green overlay preserving crisp photo visibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-bcet-forestDark/90 via-bcet-forest/60 to-bcet-forestDark/50" />
          <div className="absolute inset-0 bg-gradient-to-r from-bcet-forestDark/85 via-bcet-forest/55 to-bcet-forest/15" />

          {/* Subtle gold vertical hairline frame detail */}
          <div className="hidden lg:block absolute left-8 top-10 bottom-24 w-px bg-bcet-gold/30 pointer-events-none" />

          {/* Main editorial hero content */}
          <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28 pb-10">
            <div className="max-w-3xl space-y-6 animate-fade-up">
              {/* Institutional label */}
              <div className="flex items-center gap-3">
                <span className="gold-rule w-10 sm:w-14" />
                <span className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-bcet-gold">
                  Bidhan Nagar &middot; Durgapur &middot; West Bengal
                </span>
              </div>

              <h1 className="font-editorial text-3xl sm:text-5xl lg:text-[54px] font-bold text-white tracking-tight leading-[1.1] uppercase">
                Bengal College of Engineering and Technology
              </h1>

              <p className="font-editorial italic text-xl sm:text-2xl lg:text-[28px] text-bcet-gold font-medium leading-snug">
                &ldquo;Empowering Minds. Engineering the Future.&rdquo;
              </p>

              <p className="text-sm sm:text-base lg:text-lg text-white/90 max-w-2xl leading-relaxed font-normal">
                One connected digital platform for students, faculty, and academic administration.
              </p>

              {/* Hero CTAs */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
                <a
                  href="#portals"
                  className="inline-flex items-center justify-center gap-2.5 bg-bcet-gold hover:bg-bcet-goldDark text-bcet-forestDark px-7 py-3.5 rounded-lg text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5"
                >
                  Explore Academic Portal
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2.5 bg-bcet-forestDark/50 hover:bg-bcet-forestDark/75 backdrop-blur-sm text-white border border-white/50 hover:border-bcet-gold px-7 py-3.5 rounded-lg text-sm font-semibold transition-all duration-200"
                >
                  Student / Faculty Login
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Overlapping real photo thumbnails + Slide Controls + Scroll Indicator */}
          <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-6 sm:pb-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-t border-white/15 pt-5">
              {/* Slide indicator & caption */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous campus photograph"
                    className="w-8 h-8 rounded-full border border-white/30 hover:border-bcet-gold hover:bg-bcet-gold hover:text-bcet-forestDark text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next campus photograph"
                    className="w-8 h-8 rounded-full border border-white/30 hover:border-bcet-gold hover:bg-bcet-gold hover:text-bcet-forestDark text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-bcet-gold font-semibold">
                    Campus View {String(activeSlide + 1).padStart(2, '0')} / {String(HERO_SLIDES.length).padStart(2, '0')}
                  </p>
                  <p className="text-xs sm:text-sm text-white/90 font-medium truncate">
                    {HERO_SLIDES[activeSlide].label}
                  </p>
                </div>
              </div>

              {/* Thumbnail strip of all 4 real BCET photos */}
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Show ${slide.label}`}
                    className={`relative flex-shrink-0 w-16 h-11 sm:w-20 sm:h-12 rounded-lg overflow-hidden border-2 transition-all duration-300 ${
                      idx === activeSlide
                        ? 'border-bcet-gold scale-105 opacity-100'
                        : 'border-white/30 opacity-65 hover:opacity-95'
                    }`}
                  >
                    <img
                      src={slide.src}
                      alt={slide.label}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Subtle scroll-down indicator */}
            <a
              href="#about"
              aria-label="Scroll to Welcome section"
              className="hidden lg:inline-flex flex-col items-center gap-1 absolute left-1/2 -translate-x-1/2 bottom-2 text-white/70 hover:text-bcet-gold transition-colors"
            >
              <span className="text-[9px] uppercase tracking-[0.2em]">Scroll</span>
              <ChevronDown className="w-4 h-4 animate-bounce" />
            </a>
          </div>
        </section>

        {/* ============================================================
            C. WELCOME SECTION (TWO-COLUMN EDITORIAL)
        ============================================================ */}
        <section id="about" className="py-20 sm:py-24 lg:py-28 bg-bcet-ivory">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Left: Editorial copy */}
              <Reveal className="lg:col-span-6 space-y-6">
                <div className="flex items-center gap-3">
                  <span className="gold-rule w-10" />
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-bcet-emerald">
                    About the Platform
                  </span>
                </div>

                <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-bold text-bcet-forest leading-tight">
                  Welcome to BCET
                </h2>

                <p className="text-base sm:text-[17px] text-bcet-charcoal/85 leading-relaxed">
                  Discover a smarter way to manage academic activities through an integrated digital
                  platform designed to connect students, faculty, and administration.
                </p>

                <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white border border-bcet-border rounded-xl p-4 space-y-1">
                    <div className="flex items-center gap-2 text-bcet-forest">
                      <ShieldCheck className="w-4 h-4 text-bcet-emerald" />
                      <span className="text-sm font-semibold">Role-Based Access</span>
                    </div>
                    <p className="text-xs text-bcet-muted leading-relaxed">
                      Dedicated workspaces for Students, Faculty, and Academic Administrators.
                    </p>
                  </div>

                  <div className="bg-white border border-bcet-border rounded-xl p-4 space-y-1">
                    <div className="flex items-center gap-2 text-bcet-forest">
                      <Building2 className="w-4 h-4 text-bcet-emerald" />
                      <span className="text-sm font-semibold">Unified Academic Core</span>
                    </div>
                    <p className="text-xs text-bcet-muted leading-relaxed">
                      Attendance, results, coursework, timetables, and notices synced in real time.
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex items-start gap-2.5 text-sm text-bcet-muted border-t border-bcet-border">
                  <MapPin className="w-4 h-4 text-bcet-goldDark flex-shrink-0 mt-1" />
                  <span>
                    Shahid Sukumar Banerjee Sarani, Bidhan Nagar, Durgapur 713 212, West Bengal, India.
                  </span>
                </div>
              </Reveal>

              {/* Right: Actual BCET Central Library photograph */}
              <Reveal className="lg:col-span-6" delayMs={120}>
                <div className="relative">
                  {/* Subtle editorial gold corner frame */}
                  <div className="hidden sm:block absolute -top-3.5 -right-3.5 w-28 h-28 border-t-2 border-r-2 border-bcet-gold rounded-tr-2xl pointer-events-none" />
                  <div className="hidden sm:block absolute -bottom-3.5 -left-3.5 w-28 h-28 border-b-2 border-l-2 border-bcet-forest/30 rounded-bl-2xl pointer-events-none" />

                  <div className="relative overflow-hidden rounded-2xl border border-bcet-border bg-white shadow-editorial-lg">
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <img
                        src={CAMPUS_IMAGES.centralLibrary.src}
                        alt={CAMPUS_IMAGES.centralLibrary.alt}
                        className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                        loading="lazy"
                      />
                    </div>
                    <div className="px-5 py-3.5 bg-white border-t border-bcet-border flex items-center justify-between gap-4">
                      <div>
                        <p className="font-editorial font-semibold text-sm text-bcet-forest">
                          {CAMPUS_IMAGES.centralLibrary.label}
                        </p>
                        <p className="text-xs text-bcet-muted">BCET Campus, Durgapur</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxIndex(
                            GALLERY_PHOTOS.findIndex((p) => p.id === CAMPUS_IMAGES.centralLibrary.id)
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-bcet-emerald hover:text-bcet-forest transition-colors"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        View
                      </button>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ============================================================
            D. EIGHT ACADEMIC FEATURES
        ============================================================ */}
        <section id="features" className="py-20 sm:py-24 bg-white border-y border-bcet-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl mx-auto text-center space-y-4 mb-14">
              <div className="inline-flex items-center gap-3">
                <span className="gold-rule w-8" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-bcet-emerald">
                  Core Capabilities
                </span>
                <span className="gold-rule w-8" />
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-bcet-forest">
                Academic Features
              </h2>
              <p className="text-sm sm:text-base text-bcet-muted leading-relaxed">
                Eight integrated modules engineered to streamline daily campus operations with clarity and precision.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <Reveal key={feat.title} delayMs={idx * 45}>
                    <div className="h-full bg-white rounded-2xl border border-bcet-border overflow-hidden group transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial-lg hover:border-bcet-emerald/40 flex flex-col">
                      {/* Green accent top line */}
                      <div className="h-[3px] w-full bg-bcet-emerald group-hover:bg-bcet-gold transition-colors duration-300" />
                      <div className="p-6 flex-1 flex flex-col space-y-4">
                        <div className="w-11 h-11 rounded-xl bg-bcet-emeraldSoft text-bcet-forest flex items-center justify-center border border-bcet-emerald/15 group-hover:bg-bcet-forest group-hover:text-bcet-gold transition-colors duration-300">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="space-y-2 flex-1">
                          <h3 className="font-editorial text-[19px] font-bold text-bcet-forest leading-snug">
                            {feat.title}
                          </h3>
                          <p className="text-[13px] text-bcet-muted leading-relaxed">{feat.desc}</p>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================
            E. THREE ACADEMIC PORTALS
        ============================================================ */}
        <section id="portals" className="py-20 sm:py-24 bg-bcet-ivory">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl mx-auto text-center space-y-4 mb-14">
              <div className="inline-flex items-center gap-3">
                <span className="gold-rule w-8" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-bcet-emerald">
                  Dedicated Workspaces
                </span>
                <span className="gold-rule w-8" />
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-bcet-forest">
                Three Academic Portals
              </h2>
              <p className="text-sm sm:text-base text-bcet-muted leading-relaxed">
                Select your institutional role to access tailored academic tools and real-time records.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
              {portals.map((portal, idx) => {
                const Icon = portal.icon;
                const isPrimary = portal.accent === 'forest';
                return (
                  <Reveal key={portal.title} delayMs={idx * 90}>
                    <div
                      className={`h-full rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 flex flex-col ${
                        isPrimary
                          ? 'bg-bcet-forest border-bcet-forest text-white shadow-editorial-lg'
                          : 'bg-white border-bcet-border text-bcet-charcoal shadow-editorial hover:shadow-editorial-lg'
                      }`}
                    >
                      <div
                        className={`h-1 w-full ${
                          portal.accent === 'gold'
                            ? 'bg-bcet-gold'
                            : portal.accent === 'emerald'
                            ? 'bg-bcet-emerald'
                            : 'bg-bcet-gold'
                        }`}
                      />
                      <div className="p-8 flex-1 flex flex-col">
                        <div
                          className={`w-13 h-13 w-12 h-12 rounded-xl flex items-center justify-center mb-6 ${
                            isPrimary
                              ? 'bg-white/10 text-bcet-gold border border-bcet-gold/30'
                              : portal.accent === 'gold'
                              ? 'bg-bcet-goldLight text-bcet-forestDark border border-bcet-gold/40'
                              : 'bg-bcet-emeraldSoft text-bcet-emerald border border-bcet-emerald/20'
                          }`}
                        >
                          <Icon className="w-6 h-6" />
                        </div>

                        <span
                          className={`text-[11px] uppercase tracking-[0.16em] font-semibold ${
                            isPrimary ? 'text-bcet-gold' : 'text-bcet-emerald'
                          }`}
                        >
                          {portal.subtitle}
                        </span>
                        <h3
                          className={`font-editorial text-2xl font-bold mt-1.5 ${
                            isPrimary ? 'text-white' : 'text-bcet-forest'
                          }`}
                        >
                          {portal.title}
                        </h3>

                        <div
                          className={`w-12 h-[2px] my-5 ${
                            isPrimary ? 'bg-bcet-gold/70' : 'bg-bcet-gold'
                          }`}
                        />

                        <ul className="space-y-3 flex-1 mb-8">
                          {portal.points.map((point) => (
                            <li
                              key={point}
                              className={`flex items-start gap-2.5 text-sm ${
                                isPrimary ? 'text-white/85' : 'text-bcet-charcoal/85'
                              }`}
                            >
                              <Check
                                className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                                  isPrimary ? 'text-bcet-gold' : 'text-bcet-emerald'
                                }`}
                              />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>

                        <Link
                          to={`/login?role=${portal.roleQuery}`}
                          className={`w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                            isPrimary
                              ? 'bg-bcet-gold hover:bg-bcet-goldDark text-bcet-forestDark'
                              : 'bg-bcet-forest hover:bg-bcet-forestDark text-white'
                          }`}
                        >
                          Login to {portal.title.replace(' Portal', '')}
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================
            F. HOW IT WORKS (01 — 02 — 03)
        ============================================================ */}
        <section className="py-20 sm:py-24 bg-bcet-forest text-white relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl mx-auto text-center space-y-4 mb-16">
              <div className="inline-flex items-center gap-3">
                <span className="gold-rule w-8" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-bcet-gold">
                  Seamless Workflow
                </span>
                <span className="gold-rule w-8" />
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-white">
                How It Works
              </h2>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12 relative">
              {/* Subtle connecting line on desktop */}
              <div className="hidden md:block absolute top-10 left-[18%] right-[18%] h-px bg-bcet-gold/40 pointer-events-none" />

              {steps.map((step, idx) => (
                <Reveal key={step.number} delayMs={idx * 100} className="relative text-center space-y-4">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border border-bcet-gold/50 bg-bcet-forestDark text-bcet-gold font-editorial text-2xl font-bold relative z-10">
                    {step.number}
                  </div>
                  <h3 className="font-editorial text-xl font-bold text-white pt-1">
                    {step.number} &mdash; {step.title}
                  </h3>
                  <p className="text-sm text-white/75 leading-relaxed max-w-xs mx-auto">
                    {step.desc}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            G. COLLEGE GALLERY (ACTUAL BCET PHOTOGRAPHS ONLY)
        ============================================================ */}
        <section id="gallery" className="py-20 sm:py-24 bg-bcet-ivory">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="space-y-3 max-w-xl">
                <div className="flex items-center gap-3">
                  <span className="gold-rule w-10" />
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-bcet-emerald">
                    Campus Architecture
                  </span>
                </div>
                <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-bcet-forest">
                  College Gallery
                </h2>
                <p className="text-sm sm:text-base text-bcet-muted">
                  Photographs of the Bengal College of Engineering and Technology campus in Bidhan Nagar, Durgapur.
                </p>
              </div>
              <p className="text-xs uppercase tracking-[0.14em] text-bcet-muted">
                Click any photograph to enlarge
              </p>
            </Reveal>

            {/* Editorial asymmetric grid respecting actual aspect ratios */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6">
              {/* Photo 1: Panoramic Campus Aerial (1024x400) */}
              <Reveal className="md:col-span-12">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(0)}
                  className="group relative w-full text-left overflow-hidden rounded-2xl border border-bcet-border bg-white shadow-editorial block focus:outline-none focus:ring-2 focus:ring-bcet-gold"
                >
                  <div className="aspect-[16/7] sm:aspect-[2.45/1] w-full overflow-hidden">
                    <img
                      src={GALLERY_PHOTOS[0].src}
                      alt={GALLERY_PHOTOS[0].alt}
                      className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-bcet-forestDark/80 via-transparent to-transparent opacity-90 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 flex items-end justify-between gap-4">
                    <div>
                      <span className="gold-rule w-8 mb-2" />
                      <h3 className="font-editorial text-lg sm:text-2xl font-bold text-white">
                        {GALLERY_PHOTOS[0].label}
                      </h3>
                      <p className="text-xs sm:text-sm text-white/80 mt-0.5 hidden sm:block">
                        {GALLERY_PHOTOS[0].caption}
                      </p>
                    </div>
                    <span className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-sm border border-white/30 text-white flex items-center justify-center flex-shrink-0 group-hover:bg-bcet-gold group-hover:text-bcet-forestDark group-hover:border-bcet-gold transition-colors">
                      <Maximize2 className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              </Reveal>

              {/* Photo 2: Central Library (1024x768) */}
              <Reveal className="md:col-span-5" delayMs={60}>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(1)}
                  className="group relative w-full h-full text-left overflow-hidden rounded-2xl border border-bcet-border bg-white shadow-editorial block focus:outline-none focus:ring-2 focus:ring-bcet-gold"
                >
                  <div className="aspect-[4/3] md:h-full w-full overflow-hidden">
                    <img
                      src={GALLERY_PHOTOS[1].src}
                      alt={GALLERY_PHOTOS[1].alt}
                      className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                      loading="lazy"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-bcet-forestDark/80 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 flex items-end justify-between gap-3">
                    <div>
                      <h3 className="font-editorial text-lg font-bold text-white">
                        {GALLERY_PHOTOS[1].label}
                      </h3>
                    </div>
                    <span className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/30 text-white flex items-center justify-center flex-shrink-0 group-hover:bg-bcet-gold group-hover:text-bcet-forestDark transition-colors">
                      <Maximize2 className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              </Reveal>

              {/* Photo 3: CST Block (800x534) */}
              <Reveal className="md:col-span-4" delayMs={120}>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(2)}
                  className="group relative w-full h-full text-left overflow-hidden rounded-2xl border border-bcet-border bg-white shadow-editorial block focus:outline-none focus:ring-2 focus:ring-bcet-gold"
                >
                  <div className="aspect-[3/2] md:aspect-[4/3] md:h-full w-full overflow-hidden">
                    <img
                      src={GALLERY_PHOTOS[2].src}
                      alt={GALLERY_PHOTOS[2].alt}
                      className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                      loading="lazy"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-bcet-forestDark/80 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 flex items-end justify-between gap-3">
                    <div>
                      <h3 className="font-editorial text-base sm:text-lg font-bold text-white">
                        {GALLERY_PHOTOS[2].label}
                      </h3>
                    </div>
                    <span className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/30 text-white flex items-center justify-center flex-shrink-0 group-hover:bg-bcet-gold group-hover:text-bcet-forestDark transition-colors">
                      <Maximize2 className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              </Reveal>

              {/* Photo 4: Main Entrance Gate (768x576) */}
              <Reveal className="md:col-span-3" delayMs={180}>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(3)}
                  className="group relative w-full h-full text-left overflow-hidden rounded-2xl border border-bcet-border bg-white shadow-editorial block focus:outline-none focus:ring-2 focus:ring-bcet-gold"
                >
                  <div className="aspect-[4/3] md:h-full w-full overflow-hidden">
                    <img
                      src={GALLERY_PHOTOS[3].src}
                      alt={GALLERY_PHOTOS[3].alt}
                      className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                      loading="lazy"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-bcet-forestDark/80 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 flex items-end justify-between gap-3">
                    <div>
                      <h3 className="font-editorial text-base sm:text-lg font-bold text-white">
                        {GALLERY_PHOTOS[3].label}
                      </h3>
                    </div>
                    <span className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm border border-white/30 text-white flex items-center justify-center flex-shrink-0 group-hover:bg-bcet-gold group-hover:text-bcet-forestDark transition-colors">
                      <Maximize2 className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ============================================================
            LIVE OFFICIAL NOTICES (Connected to Backend API)
        ============================================================ */}
        {notices.length > 0 && (
          <section className="py-16 sm:py-20 bg-white border-t border-bcet-border">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="gold-rule w-8" />
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-bcet-emerald">
                      Latest Circulars
                    </span>
                  </div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-bcet-forest">
                    Notices &amp; Announcements
                  </h2>
                </div>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-bcet-emerald hover:text-bcet-forest inline-flex items-center gap-1.5 transition-colors"
                >
                  Sign in for full notice board <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {notices.map((n) => (
                  <article
                    key={n.id}
                    className="editorial-card p-6 flex flex-col justify-between gap-4 border-l-[3px] border-l-bcet-gold"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-bcet-emeraldSoft text-bcet-emeraldDark">
                          {n.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-bcet-muted">
                          <Calendar className="w-3 h-3" />
                          {new Date(n.publishDate).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="font-editorial text-lg font-bold text-bcet-forest leading-snug">
                        {n.title}
                      </h3>
                      <p className="text-xs text-bcet-muted line-clamp-2 leading-relaxed">
                        {n.content}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />

      {/* Accessible Photo Lightbox */}
      <GalleryLightbox
        photos={GALLERY_PHOTOS}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(idx) => setLightboxIndex(idx)}
      />
    </div>
  );
};
