import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import { Loader } from './Loader';

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { loading, isAdmin, user } = useAuth();

  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" state={{ from: { pathname: '/admin' } }} replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
}