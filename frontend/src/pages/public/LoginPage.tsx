import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  LogIn,
  Lock,
  Mail,
  AlertCircle,
  ShieldAlert,
  ArrowLeft,
  MapPin,
} from 'lucide-react';
import { Logo } from '../../components/common/Logo';
import { LOGIN_SLIDES } from '../../config/images';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

const REMEMBER_EMAIL_KEY = 'bcet_remembered_identifier';

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [identifier, setIdentifier] = useState(() => {
    try {
      return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBER_EMAIL_KEY));
    } catch {
      return false;
    }
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const isExpired = searchParams.get('expired') === 'true';
  const roleHint = searchParams.get('role')?.toUpperCase();

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % LOGIN_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.post<{
        success: boolean;
        message: string;
        token: string;
        user: any;
      }>('/auth/login', {
        identifier,
        password,
      });

      if (res.success && res.token) {
        // Safely store only the non-sensitive email/username preference
        try {
          if (rememberMe) {
            localStorage.setItem(REMEMBER_EMAIL_KEY, identifier);
          } else {
            localStorage.removeItem(REMEMBER_EMAIL_KEY);
          }
        } catch {
          // Ignore storage errors
        }

        login(res.token, res.user);
        showToast('Signed in successfully. Welcome to BCET Portal.', 'success');

        if (res.user.role === 'ADMIN') {
          navigate('/admin/dashboard', { replace: true });
        } else if (res.user.role === 'FACULTY') {
          navigate('/faculty/dashboard', { replace: true });
        } else {
          navigate('/student/dashboard', { replace: true });
        }
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify your institutional credentials.');
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (userType: 'ADMIN' | 'FACULTY' | 'STUDENT') => {
    setError(null);
    if (userType === 'ADMIN') {
      setIdentifier('admin@bcet.edu.in');
      setPassword('Admin@123');
    } else if (userType === 'FACULTY') {
      setIdentifier('subhash.dey@bcet.edu.in');
      setPassword('Faculty@123');
    } else {
      setIdentifier('rahul.verma@bcet.edu.in');
      setPassword('Student@123');
    }
  };

  const roleSubtitle =
    roleHint === 'ADMIN'
      ? 'Administration Portal'
      : roleHint === 'FACULTY'
      ? 'Faculty Portal'
      : roleHint === 'STUDENT'
      ? 'Student Portal'
      : 'Institutional Portal';

  return (
    <div className="min-h-screen bg-bcet-ivory flex flex-col lg:flex-row">
      {/* LEFT PANEL: Actual BCET Campus Photography & Branding */}
      <div className="relative lg:w-[50%] xl:w-[54%] min-h-[260px] sm:min-h-[320px] lg:min-h-screen bg-bcet-forestDark flex flex-col justify-between overflow-hidden">
        {LOGIN_SLIDES.map((slide, idx) => (
          <img
            key={slide.id}
            src={slide.src}
            alt={slide.alt}
            style={{ objectPosition: slide.objectPosition || 'center center' }}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
              idx === slideIdx ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}

        {/* Deep forest-green overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-bcet-forestDark/95 via-bcet-forest/70 to-bcet-forestDark/60" />

        {/* Gold top accent */}
        <div className="relative z-10 h-1 w-full bg-bcet-gold" />

        {/* Top Branding */}
        <div className="relative z-10 p-6 sm:p-10 lg:p-12 flex items-center justify-between gap-4">
          <Link to="/" className="focus:outline-none">
            <Logo light size="md" />
          </Link>
        </div>

        {/* Bottom Editorial Statement */}
        <div className="relative z-10 p-6 sm:p-10 lg:p-12 space-y-4">
          <span className="gold-rule w-12" />
          <h1 className="font-editorial text-2xl sm:text-3xl xl:text-4xl font-bold text-white leading-tight uppercase max-w-lg">
            Bengal College of Engineering and Technology
          </h1>
          <p className="font-editorial italic text-lg sm:text-xl text-bcet-gold font-medium">
            &ldquo;Empowering Minds. Engineering the Future.&rdquo;
          </p>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/15">
            <div className="flex items-start gap-2 text-xs text-white/75">
              <MapPin className="w-4 h-4 text-bcet-gold flex-shrink-0 mt-0.5" />
              <span>Shahid Sukumar Banerjee Sarani, Bidhan Nagar, Durgapur 713 212</span>
            </div>
            <div className="flex items-center gap-2">
              {LOGIN_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`View ${s.label}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === slideIdx ? 'w-7 bg-bcet-gold' : 'w-2 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: Clean Institutional Login Form */}
      <div className="flex-1 flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14 xl:px-20">
        <div className="w-full max-w-md mx-auto space-y-7">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-bcet-emerald hover:text-bcet-forest transition-colors mb-6"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Homepage
            </Link>

            <div className="flex items-center gap-2.5 mb-2">
              <span className="gold-rule w-7" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-bcet-emerald">
                {roleSubtitle}
              </span>
            </div>
            <h2 className="font-editorial text-3xl font-bold text-bcet-forest tracking-tight">
              Sign In
            </h2>
            <p className="mt-1.5 text-sm text-bcet-muted">
              Enter your institutional credentials to access your academic workspace.
            </p>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-bcet-border shadow-editorial space-y-5">
            {isExpired && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2.5 text-xs text-amber-800">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>Your session has expired. Please sign in again.</span>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
                <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="login-identifier"
                  className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-bcet-charcoal mb-1.5"
                >
                  Email / Username
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-bcet-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-identifier"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="name@bcet.edu.in"
                    autoComplete="username"
                    className="editorial-input pl-10 py-3"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-bcet-charcoal"
                  >
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-bcet-emerald hover:text-bcet-forest hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-bcet-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="editorial-input pl-10 pr-11 py-3"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-bcet-muted hover:text-bcet-forest transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-bcet-border text-bcet-forest focus:ring-bcet-emerald accent-bcet-forest"
                  />
                  <span className="text-xs text-bcet-muted">Remember email on this device</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-semibold text-white bg-bcet-forest hover:bg-bcet-forestDark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-bcet-gold transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-bcet-gold rounded-full animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 text-bcet-gold" />
                    Login to Portal
                  </>
                )}
              </button>
            </form>

            {/* Quick-Fill Demo Accounts preserved for evaluation */}
            <div className="pt-5 border-t border-bcet-border">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-bcet-muted text-center mb-3">
                Quick-Fill Demo Accounts
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => quickFill('STUDENT')}
                  className="py-2 px-2 text-xs font-semibold rounded-lg border border-bcet-emerald/25 bg-bcet-emeraldSoft text-bcet-emeraldDark hover:bg-bcet-emerald hover:text-white transition-colors"
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => quickFill('FACULTY')}
                  className="py-2 px-2 text-xs font-semibold rounded-lg border border-bcet-forest/20 bg-bcet-forest/10 text-bcet-forest hover:bg-bcet-forest hover:text-white transition-colors"
                >
                  Faculty
                </button>
                <button
                  type="button"
                  onClick={() => quickFill('ADMIN')}
                  className="py-2 px-2 text-xs font-semibold rounded-lg border border-bcet-gold/50 bg-bcet-goldLight text-bcet-forestDark hover:bg-bcet-gold transition-colors"
                >
                  Admin
                </button>
              </div>
              <p className="text-[10px] text-center text-bcet-muted mt-2.5">
                Pre-seeded institutional accounts for testing role-based access.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
