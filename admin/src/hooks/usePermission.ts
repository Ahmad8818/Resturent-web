import { useAuth } from './useAuth';

export const usePermission = () => {
  const { user } = useAuth();

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;

    // Direct role bypass for admin/owner in the infrastructure hook
    if (user.role === 'admin') return true;

    // Custom permissions check matching the backend population
    const permissions: string[] = (user as any).permissions || [];
    return permissions.includes(permission);
  };

  return { hasPermission };
};

export default usePermission;
