import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Lets the page open only for logged-in users with the given role.
// Anyone else goes back to their home page.
export default function RoleRoute({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to="/home" replace />;
  return children;
}
