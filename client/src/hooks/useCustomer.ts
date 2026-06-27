import { useCustomerContext } from '@/context/CustomerContext';
import { useAuth } from '@/hooks/useAuth';

export function useCustomer() {
  const context = useCustomerContext();
  const auth = useAuth();

  const getCustomerIdentity = () => {
    if (auth.isAuthenticated && auth.user) {
      return {
        name: auth.user.name,
        email: auth.user.email,
        phone: auth.user.phone || '',
        customerId: auth.user._id,
        isGuest: false
      };
    }
    
    if (context.guestDetails) {
      return {
        name: context.guestDetails.name,
        email: context.guestDetails.email || '',
        phone: context.guestDetails.phone,
        customerId: undefined,
        isGuest: true
      };
    }

    return null;
  };

  return {
    ...context,
    identity: getCustomerIdentity(),
    isAuthenticated: auth.isAuthenticated,
    user: auth.user,
    logout: auth.logout
  };
}
