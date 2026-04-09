export interface Review {
    user: string;
    comment: string;
    rating: number;
    date?: string;
}

export interface Product {
    id: string;
    name: string;
    images: string[];
    price: number;
    description: string;
    ingredients: string[];
    rating: number;
    reviews: Review[];
    availability: boolean;
    category: string;
}

export const DUMMY_PRODUCTS: Product[] = [
    {
        id: "1",
        name: "Cheese Pizza",
        images: [
            "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80",
            "https://images.unsplash.com/photo-1574071318508-1cdbad80ad38?w=800&q=80",
            "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=800&q=80"
        ],
        price: 12,
        description: "Delicious cheese pizza made with fresh mozzarella, tangy tomato sauce, and a perfectly crispy crust. Topped with fresh basil for an authentic Italian taste.",
        ingredients: ["Mozzarella Cheese", "Tomato Sauce", "Wheat Dough", "Fresh Basil", "Olive Oil"],
        rating: 4.5,
        reviews: [
            { user: "Ali", comment: "The best cheese pizza in town! Truly authentic.", rating: 5, date: "2024-03-01" },
            { user: "Sara", comment: "Good but a bit salty for my taste. Crust is amazing though.", rating: 4, date: "2024-02-28" }
        ],
        availability: true,
        category: "pizza"
    },
    {
        id: "2",
        name: "Beef Burger",
        images: [
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80",
            "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=80",
            "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=800&q=80"
        ],
        price: 8,
        description: "Juicy flame-grilled beef patty served with melted cheddar cheese, crisp lettuce, ripe tomatoes, and our secret house sauce in a toasted brioche bun.",
        ingredients: ["Prime Beef", "Cheddar Cheese", "Brioche Bun", "Lettuce", "Tomato", "Special Sauce"],
        rating: 4.8,
        reviews: [
            { user: "Hamza", comment: "Juicy and flavorful. The sauce is incredible!", rating: 5, date: "2024-03-05" }
        ],
        availability: true,
        category: "burger"
    },
    {
        id: "3",
        name: "Pasta Carbonara",
        images: [
            "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800&q=80",
            "https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=800&q=80",
            "https://images.unsplash.com/photo-1626700051175-6518a4993f47?w=800&q=80"
        ],
        price: 15,
        description: "Classic Italian pasta dish made with eggs, hard cheese, cured pork, and black pepper. Creamy without the cream, just like in Rome.",
        ingredients: ["Spaghetti", "Eggs", "Pecorino Romano", "Guanciale", "Black Pepper"],
        rating: 4.7,
        reviews: [
            { user: "Zain", comment: "Proper carbonara! No cream in sight. Perfection.", rating: 5, date: "2024-03-02" }
        ],
        availability: true,
        category: "pasta"
    },
    {
        id: "4",
        name: "Chicken Burger",
        images: [
            "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=800&q=80",
            "https://images.unsplash.com/photo-1563379091339-03b21bc4a4f8?w=800&q=80",
            "https://images.unsplash.com/photo-1521305916504-4a1121188589?w=800&q=80"
        ],
        price: 7,
        description: "Crispy fried chicken breast with spicy mayo, pickles, and slaw. The ultimate comfort food burger.",
        ingredients: ["Chicken Breast", "Spicy Mayo", "Pickles", "Coleslaw", "Bun"],
        rating: 4.3,
        reviews: [],
        availability: true,
        category: "burger"
    },
    {
        id: "5",
        name: "Pepperoni Pizza",
        images: [
            "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80",
            "https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?w=800&q=80",
            "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80"
        ],
        price: 14,
        description: "Spicy pepperoni slices and melted mozzarella over our signature tomato sauce. A classic favorite for a reason.",
        ingredients: ["Pepperoni", "Mozzarella", "Tomato Sauce", "Dough"],
        rating: 4.9,
        reviews: [
            { user: "Amina", comment: "Generous pepperoni topping! Will order again.", rating: 5, date: "2024-03-04" }
        ],
        availability: true,
        category: "pizza"
    },
    {
        id: "6",
        name: "Pasta Bolognese",
        images: [
            "https://images.unsplash.com/photo-1598866594230-a7c12756260f?w=800&q=80",
            "https://images.unsplash.com/photo-1621510456681-23a02bb70f89?w=800&q=80"
        ],
        price: 13,
        description: "Hearty pasta with a rich, slow-cooked meat sauce and freshly grated parmesan.",
        ingredients: ["Tagliatelle", "Ground Beef", "Tomato", "Carrots", "Parmesan"],
        rating: 4.6,
        reviews: [],
        availability: true,
        category: "pasta"
    },
    {
        id: "7",
        name: "Chicken Wings",
        images: [
            "https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=800&q=80",
            "https://images.unsplash.com/photo-1567622646636-f487a7b1fb1b?w=800&q=80"
        ],
        price: 10,
        description: "Buffalo-style spicy chicken wings served with celery sticks and blue cheese dip.",
        ingredients: ["Chicken Wings", "Buffalo Sauce", "Butter", "Blue Cheese", "Celery"],
        rating: 4.4,
        reviews: [],
        availability: true,
        category: "sides"
    },
    {
        id: "8",
        name: "Tasty Burger",
        images: [
            "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=80",
            "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80"
        ],
        price: 14,
        description: "A very tasty burger with extra cheese and a perfectly grilled patty.",
        ingredients: ["Beef Patty", "Cheese", "Lettuce", "Tomato", "Bun"],
        rating: 4.6,
        reviews: [],
        availability: true,
        category: "burger"
    },
    {
        id: "9",
        name: "Delicious Pasta",
        images: [
            "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&q=80",
            "https://images.unsplash.com/photo-1621510456681-23a02bb70f89?w=800&q=80"
        ],
        price: 10,
        description: "Delicious pasta served in a rich tomato and basil sauce.",
        ingredients: ["Pasta", "Tomato Sauce", "Basil", "Olive Oil", "Garlic"],
        rating: 4.7,
        reviews: [],
        availability: true,
        category: "pasta"
    }
];
