export interface SnackItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'Popcorn' | 'Combos' | 'Drinks' | 'Bites';
  emoji: string;
  gradient: string;
  tag?: string;
}

export const SNACKS: SnackItem[] = [
  {
    id: 'caramel-popcorn',
    name: 'Salted Caramel Popcorn (L)',
    description: 'Freshly popped gourmet kernels glazed in warm butter caramel',
    price: 340,
    category: 'Popcorn',
    emoji: '🍿',
    gradient: 'from-amber-500/20 to-orange-600/20',
    tag: 'Bestseller',
  },
  {
    id: 'couple-combo',
    name: 'Cineverse Couple Combo',
    description: '1 Large Tub Popcorn + 2 Regular Pepsi + Loaded Cheese Nachos',
    price: 690,
    category: 'Combos',
    emoji: '🎬',
    gradient: 'from-yellow-500/20 to-amber-600/20',
    tag: 'Save ₹160',
  },
  {
    id: 'cheese-nachos',
    name: 'Jalapeño Cheese Nachos',
    description: 'Crispy tortilla chips with warm cheddar dip & pickled jalapeños',
    price: 280,
    category: 'Bites',
    emoji: '🧀',
    gradient: 'from-orange-500/20 to-red-500/20',
  },
  {
    id: 'peri-fries',
    name: 'Peri-Peri Loaded Fries',
    description: 'Golden crinkle fries tossed in smoky peri-peri spice',
    price: 220,
    category: 'Bites',
    emoji: '🍟',
    gradient: 'from-red-500/20 to-rose-600/20',
  },
  {
    id: 'cold-brew',
    name: 'Iced Hazelnut Cold Brew',
    description: 'Slow-steeped arabica coffee over ice with roasted hazelnut',
    price: 240,
    category: 'Drinks',
    emoji: '🧋',
    gradient: 'from-stone-500/20 to-amber-900/20',
  },
  {
    id: 'coke-zero',
    name: 'Chilled Coke Zero (500ml)',
    description: 'Ice-cold zero sugar refreshment served with lemon',
    price: 150,
    category: 'Drinks',
    emoji: '🥤',
    gradient: 'from-zinc-500/20 to-red-900/20',
  },
];
