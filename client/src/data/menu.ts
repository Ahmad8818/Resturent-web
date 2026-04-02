export interface MenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    category: 'Burger' | 'Pizza' | 'Pasta' | 'Fries';
    image: string;
}

export interface Offer {
    id: number;
    title: string;
    discount: string;
    image: string;
}

export const menuItems: MenuItem[] = [
    { id: '65f1a1b2c3d4e5f6a1b2c3d1', name: 'Delicious Pizza', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 20, category: 'Pizza', image: 'f1.png' },
    { id: '65f1a1b2c3d4e5f6a1b2c3d2', name: 'Delicious Burger', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 15, category: 'Burger', image: 'f2.png' },
    { id: '65f1a1b2c3d4e5f6a1b2c3d3', name: 'Delicious Pizza', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 17, category: 'Pizza', image: 'f3.png' },
    { id: '65f1a1b2c3d4e5f6a1b2c3d4', name: 'Delicious Pasta', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 18, category: 'Pasta', image: 'f4.png' },
    { id: '65f1a1b2c3d4e5f6a1b2c3d5', name: 'French Fries', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 10, category: 'Fries', image: 'f5.png' },
    { id: '65f1a1b2c3d4e5f6a1b2c3d6', name: 'Delicious Pizza', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 15, category: 'Pizza', image: 'f6.png' },
    { id: '65f1a1b2c3d4e5f6a1b2c3d7', name: 'Tasty Burger', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 12, category: 'Burger', image: 'f7.png' },
    { id: '65f1a1b2c3d4e5f6a1b2c3d8', name: 'Tasty Burger', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 14, category: 'Burger', image: 'f8.png' },
    { id: '65f1a1b2c3d4e5f6a1b2c3d9', name: 'Delicious Pasta', description: 'Veniam debitis quaerat officiis quasi cupiditate quo, nihil gnas!', price: 10, category: 'Pasta', image: 'f9.png' },
];

export const offers: Offer[] = [
    { id: 1, title: 'Tasty Thursdays', discount: '20% Off', image: 'o1.jpg' },
    { id: 2, title: 'Pizza Days', discount: '15% Off', image: 'o2.jpg' },
];
