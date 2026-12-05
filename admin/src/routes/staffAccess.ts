import type { UserData } from '../types';

const staffHomes = {
    admin: '/admin/dashboard', manager: '/admin/manager-portal', kitchen: '/admin/kitchen',
    waiter: '/admin/waiter', delivery: '/admin/delivery',
} as const;

export const staffContact = 'Contact your branch manager or administrator for staff panel access.';

export function staffHome(role: string) {
    return Object.prototype.hasOwnProperty.call(staffHomes, role) ? staffHomes[role as keyof typeof staffHomes] : undefined;
}

export function canOpenPanel(user: UserData | null | undefined): user is UserData {
    return !!user && user.status === 'Active' && user.verify_email === true && !!staffHome(user.role);
}
