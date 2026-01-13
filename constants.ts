
import { Product, UserProfile } from './types';

// --- ROBUST IMAGE POOL ---
// Curated high-reliability Unsplash URLs.
// Using 'auto=format&fit=crop&w=600&q=80' for balance between quality and speed.
const CATEGORY_URLS: Record<string, string[]> = {
  'Electronics': [
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80', // Headphones
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80', // Camera
    'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=600&q=80', // Smartwatch
    'https://images.unsplash.com/photo-1588872650234-5888bf2f89d2?auto=format&fit=crop&w=600&q=80', // Keyboard
    'https://images.unsplash.com/photo-1527864550417-7b792d243016?auto=format&fit=crop&w=600&q=80', // Mouse
    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80', // Laptop
    'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=600&q=80', // Speaker
    'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=600&q=80', // Phone
    'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=600&q=80', // Tech Acc
    'https://images.unsplash.com/photo-1587829741301-dc798b91add1?auto=format&fit=crop&w=600&q=80', // Keyboard 2
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca4?auto=format&fit=crop&w=600&q=80', // Laptop 2
    'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=600&q=80', // Electronics
    'https://images.unsplash.com/photo-1585338447937-7082f8fc763d?auto=format&fit=crop&w=600&q=80', // Lens
    'https://images.unsplash.com/photo-1535295972055-1c762f4483e5?auto=format&fit=crop&w=600&q=80', // Goggles
    'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=600&q=80'  // Speaker 2
  ],
  'Fashion': [
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80', // Tee
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80', // Red Shoes
    'https://images.unsplash.com/photo-1551028919-ac76c9054b1c?auto=format&fit=crop&w=600&q=80', // Jacket
    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80', // Sunglasses
    'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=600&q=80', // Black Tee
    'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80', // Denim
    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80', // Shirt
    'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=600&q=80', // Black Shirt
    'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=600&q=80', // White Clothes
    'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&w=600&q=80', // Clothes
    'https://images.unsplash.com/photo-1620799140408-ed5341cd2431?auto=format&fit=crop&w=600&q=80', // Dress
    'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80', // Shirt
    'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=600&q=80', // Shirt
    'https://images.unsplash.com/photo-1503341455253-b2e72333dbdb?auto=format&fit=crop&w=600&q=80'  // Shirt
  ],
  'Home': [
    'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&w=600&q=80', // Chair
    'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=600&q=80', // Living Room
    'https://images.unsplash.com/photo-1520978330190-27aee3a85d00?auto=format&fit=crop&w=600&q=80', // Coffee Machine
    'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', // Lamp
    'https://images.unsplash.com/photo-1584622050111-993a426fbf0a?auto=format&fit=crop&w=600&q=80', // Chair
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80', // Sofa
    'https://images.unsplash.com/photo-1507473888900-52e1ad1459ce?auto=format&fit=crop&w=600&q=80', // Modern Lamp
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80', // Chair 2
    'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=600&q=80', // Bed
    'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=600&q=80', // Sofa 2
    'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=600&q=80', // Sofa 3
    'https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=600&q=80'  // Interior
  ],
  'Sports': [
    'https://images.unsplash.com/photo-1517836357463-c25dfe94c0de?auto=format&fit=crop&w=600&q=80', // Weights
    'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=600&q=80', // Fitness
    'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=600&q=80', // Dumbbells
    'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=600&q=80', // Yoga
    'https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?auto=format&fit=crop&w=600&q=80', // Shoes
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80', // Gym
    'https://images.unsplash.com/photo-1594737625785-a6cbdabd333c?auto=format&fit=crop&w=600&q=80', // Equipment
    'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=600&q=80', // Gym
    'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=600&q=80'  // Sports
  ],
  'Beauty': [
    'https://images.unsplash.com/photo-1596462502278-27bfdd403348?auto=format&fit=crop&w=600&q=80', // Cosmetic
    'https://images.unsplash.com/photo-1612817288535-4a518e16f93f?auto=format&fit=crop&w=600&q=80', // Cream
    'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=600&q=80', // Skincare
    'https://images.unsplash.com/photo-1571781535009-5363219b0dca?auto=format&fit=crop&w=600&q=80', // Bottles
    'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80', // Oil
    'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&w=600&q=80', // Dropper
    'https://images.unsplash.com/photo-1599305090598-fe179d501227?auto=format&fit=crop&w=600&q=80'  // Product
  ],
  'Toys': [
    'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=600&q=80', // Lego
    'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80', // Bear
    'https://images.unsplash.com/photo-1500995617975-6e9a6572e816?auto=format&fit=crop&w=600&q=80', // Fidget
    'https://images.unsplash.com/photo-1532330393533-443990a51d10?auto=format&fit=crop&w=600&q=80', // Toy
    'https://images.unsplash.com/photo-1558877385-81a1c7e67d72?auto=format&fit=crop&w=600&q=80', // Toys
    'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80'  // Toy
  ],
  'Automotive': [
    'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=600&q=80', // Car
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=600&q=80', // Car 2
    'https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=600&q=80', // Car 3
    'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=600&q=80', // Wheel
    'https://images.unsplash.com/photo-1503376763036-066120622c74?auto=format&fit=crop&w=600&q=80'  // Car parts
  ],
  'Books': [
    'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80', // Bookshelf
    'https://images.unsplash.com/photo-1512820172492-55677353f020?auto=format&fit=crop&w=600&q=80', // Book
    'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=600&q=80', // Stack
    'https://images.unsplash.com/photo-1519681393798-3828fb4090bb?auto=format&fit=crop&w=600&q=80', // Cover
    'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80'  // Notebook
  ]
};

// Helper to get a stable, high-quality image URL from the curated list
const getStableImage = (category: string, index: number) => {
  const images = CATEGORY_URLS[category] || CATEGORY_URLS['Electronics'];
  // Ensure we cycle through effectively
  return images[index % images.length];
};

// --- 1. Hand-Crafted SEO-Optimized Products (20 items) ---
const FEATURED_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Wireless Noise Cancelling Headphones Pro',
    price: 299.99,
    category: 'Electronics',
    description: 'Immerse yourself in pure audio bliss with our Wireless Noise Cancelling Headphones. Engineered for the modern traveler and audiophile.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviews: 1250,
    tags: ['audio', 'wireless', 'music', 'travel', 'anc']
  },
  {
    id: 'p2',
    name: 'Ergonomic Mesh Office Chair',
    price: 199.50,
    category: 'Furniture',
    description: 'Revolutionize your workday with the Ergonomic Office Chair, designed for peak performance and posture support.',
    image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&w=600&q=80',
    rating: 4.5,
    reviews: 890,
    tags: ['office', 'comfort', 'work', 'chair', 'ergonomic']
  },
  {
    id: 'p3',
    name: 'Smart Fitness Tracker Elite',
    price: 149.00,
    category: 'Wearables',
    description: 'Unlock your potential with the Smart Fitness Watch, your 24/7 health companion.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
    rating: 4.6,
    reviews: 2100,
    tags: ['fitness', 'health', 'tech', 'watch', 'waterproof']
  },
  {
    id: 'p4',
    name: 'Organic Cotton Crew Tee',
    price: 24.99,
    category: 'Fashion',
    description: 'Experience the unmatched softness of our Organic Cotton T-Shirt.',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80',
    rating: 4.3,
    reviews: 500,
    tags: ['clothing', 'sustainable', 'casual', 'cotton', 'eco']
  },
  {
    id: 'p5',
    name: '4K Action Camera X-Treme',
    price: 349.00,
    category: 'Electronics',
    description: 'Capture the adrenaline with our 4K Action Camera.',
    image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80',
    rating: 4.7,
    reviews: 320,
    tags: ['camera', 'video', 'travel', 'sports', '4k']
  },
  {
    id: 'p6',
    name: 'Minimalist Leather Cardholder',
    price: 45.00,
    category: 'Accessories',
    description: 'Streamline your carry with the Minimalist Leather Wallet.',
    image: 'https://images.unsplash.com/photo-1627123424574-181ce5171c98?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviews: 150,
    tags: ['wallet', 'leather', 'fashion', 'gift', 'rfid']
  },
  {
    id: 'p7',
    name: 'Velocity X Running Shoes',
    price: 120.00,
    category: 'Footwear',
    description: 'Dominate the track with Velocity X Running Shoes.',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
    rating: 4.4,
    reviews: 670,
    tags: ['shoes', 'running', 'sports', 'fitness', 'comfort']
  },
  {
    id: 'p8',
    name: 'Smart Home Hub Speaker',
    price: 89.99,
    category: 'Smart Home',
    description: 'Command your home with the Smart Home Speaker Hub.',
    image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=600&q=80',
    rating: 4.2,
    reviews: 4300,
    tags: ['smart home', 'audio', 'tech', 'assistant', 'voice']
  },
  {
    id: 'p9',
    name: 'Barista Pro Espresso Machine',
    price: 599.00,
    category: 'Home',
    description: 'Bring the coffee shop experience to your kitchen.',
    image: 'https://images.unsplash.com/photo-1520978330190-27aee3a85d00?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviews: 850,
    tags: ['coffee', 'kitchen', 'home', 'luxury', 'appliance']
  },
  {
    id: 'p10',
    name: 'Eco-Grip Yoga Mat',
    price: 65.00,
    category: 'Sports',
    description: 'Find your center with the Eco-Grip Yoga Mat.',
    image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=600&q=80',
    rating: 4.7,
    reviews: 1100,
    tags: ['yoga', 'fitness', 'eco', 'sports', 'wellness']
  },
  {
    id: 'p11',
    name: 'CyberBlade Gaming Laptop',
    price: 1899.00,
    category: 'Electronics',
    description: 'Dominate the leaderboards with the CyberBlade Gaming Laptop.',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80',
    rating: 4.6,
    reviews: 420,
    tags: ['gaming', 'laptop', 'tech', 'computer', 'performance']
  },
  {
    id: 'p12',
    name: 'Radiant Glow Skincare Set',
    price: 85.00,
    category: 'Beauty',
    description: 'Reveal your most radiant self with this 3-step skincare regimen.',
    image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviews: 3200,
    tags: ['beauty', 'skincare', 'selfcare', 'gift', 'wellness']
  },
  {
    id: 'p13',
    name: 'SkyHigh Camera Drone',
    price: 799.00,
    category: 'Electronics',
    description: 'See the world from a new perspective.',
    image: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=600&q=80',
    rating: 4.5,
    reviews: 600,
    tags: ['drone', 'camera', 'tech', 'photography', 'video']
  },
  {
    id: 'p14',
    name: 'Urban Commuter Anti-Theft Backpack',
    price: 95.00,
    category: 'Accessories',
    description: 'Travel smart and safe. This water-resistant backpack features hidden zippers.',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
    rating: 4.7,
    reviews: 1500,
    tags: ['travel', 'bag', 'tech', 'security', 'work']
  },
  {
    id: 'p15',
    name: 'Smart Self-Watering Pot',
    price: 35.00,
    category: 'Home',
    description: 'Green thumb not required. This sleek, modern planter features an intelligent reservoir system.',
    image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=600&q=80',
    rating: 4.4,
    reviews: 230,
    tags: ['home', 'plants', 'smart', 'decor', 'garden']
  },
  {
    id: 'p16',
    name: 'Classic Aviator Sunglasses',
    price: 145.00,
    category: 'Fashion',
    description: 'Timeless style meets modern protection.',
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviews: 900,
    tags: ['fashion', 'sunglasses', 'summer', 'accessories', 'style']
  },
  {
    id: 'p17',
    name: 'SonicClean Electric Toothbrush',
    price: 110.00,
    category: 'Personal Care',
    description: 'Experience a dentist-level clean at home.',
    image: 'https://images.unsplash.com/photo-1559608587-c918361848c7?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviews: 2800,
    tags: ['health', 'dental', 'tech', 'personal care', 'hygiene']
  },
  {
    id: 'p18',
    name: 'Noise-Cancelling Sleep Buds',
    price: 249.00,
    category: 'Electronics',
    description: 'Drift into deep sleep instantly.',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80',
    rating: 4.3,
    reviews: 550,
    tags: ['sleep', 'wellness', 'tech', 'audio', 'health']
  },
  {
    id: 'p19',
    name: 'Cast Iron Dutch Oven',
    price: 85.00,
    category: 'Home',
    description: 'The workhorse of your kitchen.',
    image: 'https://images.unsplash.com/photo-1584990347449-a0846b1e16ea?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviews: 1800,
    tags: ['kitchen', 'cooking', 'home', 'food', 'cookware']
  },
  {
    id: 'p20',
    name: 'Retro Mechanical Keyboard',
    price: 135.00,
    category: 'Electronics',
    description: 'Nostalgia meets tactile precision.',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b91add1?auto=format&fit=crop&w=600&q=80',
    rating: 4.6,
    reviews: 720,
    tags: ['keyboard', 'tech', 'office', 'vintage', 'design']
  }
];

// --- 2. Generator for Bulk Items (IDs p21 - p500) ---
const generateBulkProducts = (startId: number, count: number): Product[] => {
  const categories = [
    { name: 'Electronics', tags: ['tech', 'gadget', 'modern', 'smart'] },
    { name: 'Fashion', tags: ['style', 'clothing', 'trend', 'seasonal'] },
    { name: 'Home', tags: ['decor', 'interior', 'living', 'comfort'] },
    { name: 'Sports', tags: ['fitness', 'active', 'outdoor', 'gym'] },
    { name: 'Beauty', tags: ['care', 'wellness', 'glow', 'organic'] },
    { name: 'Toys', tags: ['fun', 'kids', 'play', 'educational'] },
    { name: 'Automotive', tags: ['car', 'gear', 'travel', 'utility'] },
    { name: 'Books', tags: ['read', 'learn', 'story', 'bestseller'] }
  ];

  const adjectives = [
    'Premium', 'Portable', 'Smart', 'Eco-Friendly', 'Durable', 
    'Lightweight', 'Vintage', 'Modern', 'Compact', 'Professional',
    'Sleek', 'Rugged', 'Wireless', 'Handcrafted', 'Ultimate',
    'Essential', 'Luxury', 'Innovative', 'Versatile', 'Classic'
  ];

  const baseProducts = [
    { name: 'Speaker', catIdx: 0, price: 60 },
    { name: 'Charger', catIdx: 0, price: 30 },
    { name: 'Monitor', catIdx: 0, price: 250 },
    { name: 'Jacket', catIdx: 1, price: 120 },
    { name: 'Sneakers', catIdx: 1, price: 90 },
    { name: 'Scarf', catIdx: 1, price: 40 },
    { name: 'Lamp', catIdx: 2, price: 50 },
    { name: 'Rug', catIdx: 2, price: 150 },
    { name: 'Pillow', catIdx: 2, price: 35 },
    { name: 'Dumbbell Set', catIdx: 3, price: 80 },
    { name: 'Yoga Block', catIdx: 3, price: 20 },
    { name: 'Tent', catIdx: 3, price: 200 },
    { name: 'Face Cream', catIdx: 4, price: 45 },
    { name: 'Perfume', catIdx: 4, price: 95 },
    { name: 'Lipstick', catIdx: 4, price: 25 },
    { name: 'RC Car', catIdx: 5, price: 70 },
    { name: 'Puzzle', catIdx: 5, price: 20 },
    { name: 'Doll', catIdx: 5, price: 30 },
    { name: 'Car Vacuum', catIdx: 6, price: 55 },
    { name: 'Seat Cover', catIdx: 6, price: 40 },
    { name: 'Novel', catIdx: 7, price: 18 },
    { name: 'Cookbook', catIdx: 7, price: 30 }
  ];

  return Array.from({ length: count }).map((_, i) => {
    const id = `p${startId + i}`;
    const base = baseProducts[Math.floor(Math.random() * baseProducts.length)];
    const catInfo = categories[base.catIdx];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const name = `${adj} ${base.name} ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${Math.floor(Math.random() * 99)}`;
    
    const price = parseFloat((base.price * (0.8 + Math.random() * 0.4)).toFixed(2));
    
    const activeTags = catInfo.tags.filter(() => Math.random() > 0.3);
    activeTags.push(adj.toLowerCase());
    
    return {
      id,
      name,
      price,
      category: catInfo.name,
      description: `Discover the ${name}, a standout addition to our ${catInfo.name} collection. This ${adj.toLowerCase()} product combines functionality with style.`,
      // Use helper to get a real image for the category
      image: getStableImage(catInfo.name, i),
      rating: parseFloat((3.0 + Math.random() * 2.0).toFixed(1)), // 3.0 to 5.0
      reviews: Math.floor(Math.random() * 800) + 5,
      tags: [...activeTags]
    };
  });
};

// Generating 500 total products
export const MOCK_PRODUCTS: Product[] = [
  ...FEATURED_PRODUCTS,
  ...generateBulkProducts(21, 480) 
];

export const MOCK_USER: UserProfile = {
  id: 'u1',
  name: 'Alex Shopper',
  email: 'alex.shopper@example.com',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
  preferences: ['tech', 'fitness', 'modern design'],
  walletBalance: 2500.00,
  gamification: {
    level: 5,
    xp: 2450,
    nextLevelXp: 3000,
    points: 850,
    rank: 'Gold',
    streak: 12
  }
};
