import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const UnauthorizedPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin/dashboard';
    if (user.role === 'FACULTY') return '/faculty/dashboard';
    return '/student/dashboard';
  };

  return (
    <div className="min-h-screen bg-bcet-ivory flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-bcet-border shadow-editorial overflow-hidden">
        <div className="h-1 w-full bg-bcet-gold" />
        <div className="p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-700 border border-rose-200 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="font-editorial text-2xl font-bold text-bcet-forest">
            403 &mdash; Access Denied
          </h2>
          <p className="text-sm text-bcet-muted leading-relaxed">
            You do not have authorization privileges to access this portal area. Unauthorized
            attempts are recorded in the BCET institutional audit registry.
          </p>

          <div className="pt-3 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => navigate(getDashboardPath())}
              className="btn-primary text-xs"
            >
              <Home className="w-4 h-4 text-bcet-gold" />
              My Dashboard
            </button>
            <Link to="/" className="btn-outline text-xs">
              <ArrowLeft className="w-4 h-4" />
              Public Homepage
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
