import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bcet-ivory flex flex-col items-center justify-center px-4">
        <div className="w-11 h-11 border-[3px] border-bcet-border border-t-bcet-forest rounded-full animate-spin" />
        <p className="mt-5 font-editorial text-lg text-bcet-forest font-semibold">
          Bengal College of Engineering and Technology
        </p>
        <p className="mt-1 text-xs uppercase tracking-[0.14em] text-bcet-muted">
          Verifying institutional session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};
