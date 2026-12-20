import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Logo } from '../../components/common/Logo';
import { api } from '../../services/api';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await api.post<{
        success: boolean;
        message: string;
        devResetToken?: string;
      }>('/auth/forgot-password', { email });

      setSubmitted(true);
      if (res.devResetToken) {
        setDevToken(res.devResetToken);
      }
    } catch (err: any) {
      setError(err.message || 'Request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bcet-ivory flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md flex flex-col items-center text-center">
        <Link to="/" className="mb-6">
          <Logo size="md" compact />
        </Link>
        <div className="flex items-center gap-2.5 mb-2">
          <span className="gold-rule w-6" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-bcet-emerald">
            Account Recovery
          </span>
          <span className="gold-rule w-6" />
        </div>
        <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-bcet-forest tracking-tight">
          Reset Your Password
        </h2>
        <p className="mt-2 text-sm text-bcet-muted">
          Enter your institutional BCET email address to receive recovery instructions.
        </p>
      </div>

      <div className="mt-7 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white rounded-2xl border border-bcet-border shadow-editorial overflow-hidden">
          <div className="h-1 w-full bg-bcet-gold" />
          <div className="p-6 sm:p-8">
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {submitted ? (
              <div className="text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-bcet-emeraldSoft text-bcet-emerald mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                  Instructions Generated
                </h3>
                <p className="text-xs text-bcet-muted leading-relaxed">
                  If the email address exists in the BCET academic directory, recovery instructions
                  have been generated.
                </p>

                {devToken && (
                  <div className="mt-4 p-4 rounded-xl bg-bcet-ivory border border-bcet-border text-left">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-bcet-emerald block mb-1.5">
                      Development Mode Reset Token
                    </span>
                    <code className="text-xs text-bcet-charcoal bg-white p-2.5 rounded-lg block font-mono break-all select-all border border-bcet-border">
                      {devToken}
                    </code>
                    <Link
                      to={`/reset-password?token=${devToken}`}
                      className="mt-3 block text-center py-2.5 px-3 bg-bcet-forest text-white rounded-lg text-xs font-semibold hover:bg-bcet-forestDark transition-colors"
                    >
                      Proceed to Reset Password &rarr;
                    </Link>
                  </div>
                )}

                <div className="pt-3">
                  <Link
                    to="/login"
                    className="text-xs font-semibold text-bcet-emerald hover:text-bcet-forest hover:underline inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Login
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-bcet-charcoal mb-1.5">
                    Institutional Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-bcet-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@bcet.edu.in"
                      className="editorial-input pl-10 py-3"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-3"
                >
                  {loading ? 'Processing...' : 'Send Reset Link'}
                </button>

                <div className="text-center pt-1">
                  <Link
                    to="/login"
                    className="text-xs font-semibold text-bcet-emerald hover:text-bcet-forest hover:underline inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Return to Sign In
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
