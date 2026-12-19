export interface Product {
  key: string;
  name: string;
  price: number;
  weight: string;
  roastNote: string; // what roast station / character it passes
  desc: string;
  img: string;
  alt: string;
  tag?: 'Bestseller' | 'New';
  accent: 'vermillion' | 'gold' | 'sage' | 'maroon';
}

export const WHATSAPP_NUMBER = '919XXXXXXXXX'; // TODO: replace with the collective's real number

export const products: Product[] = [
  {
    key: 'classic',
    name: 'Classic Multigrain',
    price: 249,
    weight: '500 g',
    roastNote: 'Slow-roast I · even amber',
    desc: 'Seven native grains — ragi, jowar, bajra chief among them — roasted evenly so no single note leads. The everyday blend.',
    img: '/images/product-classic.svg',
    alt: 'Bowl of classic multigrain health mix with a wheat sprig',
    tag: 'Bestseller',
    accent: 'vermillion',
  },
  {
    key: 'protein',
    name: 'Protein Boost',
    price: 299,
    weight: '500 g',
    roastNote: 'Slow-roast II · sprouted first',
    desc: 'Sprouted moong and high-protein millets, sprouted before they ever meet the flame. For growing children and long days.',
    img: '/images/product-protein.svg',
    alt: 'Plate of sprouted moong and protein-rich grains',
    accent: 'sage',
  },
  {
    key: 'digestive',
    name: 'Digestive Wellness',
    price: 279,
    weight: '500 g',
    roastNote: 'Gentle roast · cooling herbs',
    desc: 'Foxtail and little millets with cooling digestive herbs. Restrained heat, gentle on the stomach, generous on taste.',
    img: '/images/product-digestive.svg',
    alt: 'Brass tumbler of digestive mix with fresh herb leaves',
    accent: 'gold',
  },
  {
    key: 'energy',
    name: 'Energy Plus',
    price: 319,
    weight: '500 g',
    roastNote: 'Slow-roast III · jaggery finish',
    desc: 'Energy-dense grains with dates, cashew, and a whisper of Mysuru jaggery. Your morning boost in a single spoonful.',
    img: '/images/product-energy.svg',
    alt: 'Energy bar of grains topped with dates, cashew and jaggery',
    tag: 'New',
    accent: 'maroon',
  },
];

export const rupee = (n: number) => '₹' + n.toLocaleString('en-IN');
