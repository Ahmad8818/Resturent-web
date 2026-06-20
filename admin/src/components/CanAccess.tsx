import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { usePermission } from '../hooks/usePermission';

type AllowedRole = 'admin' | 'manager' | 'kitchen' | 'chef' | 'waiter' | 'delivery' | 'user';

interface CanAccessProps {
  children: React.ReactNode;
  /** New: permission-based access (takes precedence over requiredRole when provided) */
  permission?: string | string[];
  /** Legacy: role-based access (used as fallback when permission is not provided) */
  requiredRole?: AllowedRole | AllowedRole[];
  fallback?: React.ReactNode;
}

/**
 * CanAccess component to conditionally render UI elements based on
 * permission (preferred) or user role (legacy fallback).
 *
 * - If `permission` is provided, access is granted when the user holds
 *   at least one of the listed permissions (via usePermission).
 * - If only `requiredRole` is provided, the legacy role-inclusion check runs.
 * - If both are provided, `permission` takes precedence.
 */
export const CanAccess: React.FC<CanAccessProps> = ({ 
  children, 
  permission,
  requiredRole = 'admin', 
  fallback = null 
}) => {
  const { user, isAuthenticated } = useAuth();
  const { hasPermission } = usePermission();

  if (!isAuthenticated || !user) {
    return <>{fallback}</>;
  }

  // Permission-based check takes precedence when provided
  if (permission) {
    const perms = Array.isArray(permission) ? permission : [permission];
    const granted = perms.some((p) => hasPermission(p));
    return granted ? <>{children}</> : <>{fallback}</>;
  }

  // Legacy role-based fallback
  const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

  if (roles.includes(user.role as AllowedRole)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};

export default CanAccess;
