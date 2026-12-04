import { Navigate } from 'react-router-dom';

function getTokenRole(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.role || null;
  } catch {
    return null;
  }
}

export default function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && getTokenRole(token) !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}
