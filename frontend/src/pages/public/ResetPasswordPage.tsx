import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Lock, ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Logo } from '../../components/common/Logo';
import { api } from '../../services/api';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token') || '';

  const [token, setToken] = useState(tokenFromUrl);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post<{ success: boolean; message: string }>('/auth/reset-password', {
        token,
        newPassword,
      });

      if (res.success) {
        setSuccess(true);
        setTimeout(() => navigate('/login'), 2500);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to reset password. Token may be expired.');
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
            Security Update
          </span>
          <span className="gold-rule w-6" />
        </div>
        <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-bcet-forest tracking-tight">
          Set New Password
        </h2>
        <p className="mt-2 text-sm text-bcet-muted">
          Create a secure password for your BCET institutional account.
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

            {success ? (
              <div className="text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-bcet-emeraldSoft text-bcet-emerald mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-editorial text-lg font-bold text-bcet-forest">
                  Password Reset Successfully
                </h3>
                <p className="text-xs text-bcet-muted">
                  Your password has been updated. Redirecting to login...
                </p>
                <Link
                  to="/login"
                  className="mt-2 inline-block text-xs font-semibold text-bcet-emerald hover:underline"
                >
                  Proceed to login now &rarr;
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-bcet-charcoal mb-1.5">
                    Reset Token
                  </label>
                  <input
                    type="text"
                    required
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste token received"
                    className="editorial-input font-mono py-3"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-bcet-charcoal mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-bcet-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="editorial-input pl-10 py-3"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-bcet-charcoal mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-bcet-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="editorial-input pl-10 py-3"
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                  {loading ? 'Updating Password...' : 'Update Password'}
                </button>

                <div className="text-center pt-1">
                  <Link
                    to="/login"
                    className="text-xs font-semibold text-bcet-emerald hover:text-bcet-forest hover:underline inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Cancel and return to login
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
