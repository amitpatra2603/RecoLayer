export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  tags: string[];
}

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'iPhone 15 Pro',
    description: 'Latest Apple smartphone with titanium design and A17 Pro chip.',
    price: 134900,
    category: 'Smartphones',
    image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=400',
    tags: ['apple', 'smartphone', 'flagship'],
  },
  {
    id: 'p2',
    name: 'AirPods Pro (2nd Gen)',
    description: 'Active noise cancellation with Adaptive Audio.',
    price: 24900,
    category: 'Audio',
    image: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=400',
    tags: ['apple', 'audio', 'wireless'],
  },
  {
    id: 'p3',
    name: 'MagSafe Charger',
    description: 'Fast wireless charging for iPhone 12 and later.',
    price: 3900,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1612177398724-e5be0c2aaf36?w=400',
    tags: ['apple', 'charger', 'accessory'],
  },
  {
    id: 'p4',
    name: 'MacBook Air M2',
    description: '13-inch laptop with M2 chip, 8GB RAM, 256GB SSD.',
    price: 114900,
    category: 'Laptops',
    image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=400',
    tags: ['apple', 'laptop', 'mac'],
  },
  {
    id: 'p5',
    name: 'Apple Watch Series 9',
    description: 'Smartwatch with Always-On Retina display.',
    price: 41900,
    category: 'Wearables',
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400',
    tags: ['apple', 'smartwatch', 'wearable'],
  },
  {
    id: 'p6',
    name: 'USB-C Hub 7-in-1',
    description: 'HDMI, USB-A, SD card, ethernet, USB-C hub for MacBook.',
    price: 3499,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1625831892368-fbd74a7ef2e2?w=400',
    tags: ['hub', 'usbc', 'accessory'],
  },
  {
    id: 'p7',
    name: 'Laptop Bag 15"',
    description: 'Water-resistant laptop bag with multiple compartments.',
    price: 2999,
    category: 'Bags',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
    tags: ['bag', 'laptop', 'accessory'],
  },
  {
    id: 'p8',
    name: 'Mechanical Keyboard',
    description: 'Compact TKL mechanical keyboard with Cherry MX switches.',
    price: 7499,
    category: 'Peripherals',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400',
    tags: ['keyboard', 'mechanical', 'peripheral'],
  },
];
