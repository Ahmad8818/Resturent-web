import { TableCategory } from '../stores/useReservationStore';

export interface CategoryInfo {
    id: TableCategory;
    name: string;
    seats: string;
    reservationFee: number;
    minGuests: number;
    maxGuests: number;
}

export const CATEGORIES: CategoryInfo[] = [
    {
        id: 'couple',
        name: 'Couple Seating',
        seats: '2',
        reservationFee: 5,
        minGuests: 1,
        maxGuests: 2
    },
    {
        id: 'friends',
        name: 'Friends Seating',
        seats: '4',
        reservationFee: 10,
        minGuests: 3,
        maxGuests: 4
    },
    {
        id: 'family',
        name: 'Family Seating',
        seats: '6–8',
        reservationFee: 15,
        minGuests: 5,
        maxGuests: 8
    }
];

export function getSuggestedCategory(guests: number): TableCategory {
    if (guests <= 2) return 'couple';
    if (guests <= 4) return 'friends';
    return 'family';
}

export function getReservationFee(category: TableCategory): number {
    const cat = CATEGORIES.find(c => c.id === category);
    return cat ? cat.reservationFee : 0;
}
