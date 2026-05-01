import React from 'react';
import { useAuth } from '../hooks/useAuth';

type AllowedRole = 'admin' | 'manager' | 'kitchen' | 'chef' | 'waiter' | 'delivery' | 'user';

interface CanAccessProps {
  children: React.ReactNode;
  requiredRole?: AllowedRole | AllowedRole[];
  fallback?: React.ReactNode;
}

/**
 * CanAccess component to conditionally render UI elements based on user role
 */
export const CanAccess: React.FC<CanAccessProps> = ({ 
  children, 
  requiredRole = 'admin', 
  fallback = null 
}) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <>{fallback}</>;
  }

  const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

  if (roles.includes(user.role as AllowedRole)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};

export default CanAccess;
