import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="min-h-screen" />;
  if (!user) return <Navigate to="/auth" replace />;

  return <>{children}</>;
}
