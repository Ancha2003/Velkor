export type ProductType = 'T-Shirts' | 'Lowers';

export type FabricType =
  | 'NS Terry'
  | '4-Way Lycra NS'
  | 'Nylon Spandex Terry'
  | 'Cotton';

export type ProductColor =
  | 'Black'
  | 'Navy Blue'
  | 'Charcoal Grey'
  | 'White'
  | 'Olive Green'
  | 'Maroon'
  | string;

export type ProductSize = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export const PRODUCT_TYPES: ProductType[] = ['T-Shirts', 'Lowers'];

export const FABRIC_TYPES: FabricType[] = [
  'NS Terry',
  '4-Way Lycra NS',
  'Nylon Spandex Terry',
  'Cotton',
];

export const PRODUCT_COLORS: { name: string; hex: string }[] = [
  { name: 'Black', hex: '#111827' },
  { name: 'Navy Blue', hex: '#1E3A5F' },
  { name: 'Charcoal Grey', hex: '#4B5563' },
  { name: 'White', hex: '#F8FAFC' },
  { name: 'Olive Green', hex: '#4D5D3B' },
  { name: 'Maroon', hex: '#6B212C' },
];

export const PRODUCT_SIZES: ProductSize[] = ['S', 'M', 'L', 'XL', 'XXL'];

export const COMPANY_ADDRESS =
  'Harraiya-Amari Road, Tiraha Ke Pass, Mahughat, Harraiya, Basti – 272155, Uttar Pradesh, India';

export interface Product {
  id: number;
  slug: string;
  name: string;
  productType: ProductType;
  fabricType: FabricType;
  price: number;
  description: string;
  colors: string[];
  sizes: ProductSize[];
  images: string[];
  videoUrl: string;
  inStock: boolean;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export type EnquiryStatus = 'New' | 'Contacted' | 'Closed';

export interface Enquiry {
  id: number;
  customerName: string;
  phone: string;
  email: string;
  productRequirement: 'T-Shirts' | 'Lowers' | 'Both';
  fabricPreference: FabricType | 'Mixed / All Fabrics';
  estimatedQuantity: string;
  productName: string;
  message: string;
  source: 'contact' | 'wholesale' | 'product';
  status: EnquiryStatus;
  createdAt: string;
}

export interface PageContent {
  home: {
    categoryTshirtsTitle: string;
    categoryTshirtsTag: string;
    categoryTshirtsImage: string;
    categoryLowersTitle: string;
    categoryLowersTag: string;
    categoryLowersImage: string;
    whyItems: { title: string; subtitle: string }[];
  };
  about: {
    heading: string;
    description: string;
    factoryImage: string;
    cards: { title: string; description: string }[];
    ctaHeading: string;
    ctaSubtext: string;
  };
  wholesale: {
    heading: string;
    description: string;
    models: { title: string; moq: string; description: string }[];
    turnaroundNote: string;
  };
  contact: {
    heading: string;
    description: string;
    factoryAddress: string;
    businessHours: string;
  };
  fabrics: {
    heading: string;
    description: string;
    specs: Record<
      FabricType,
      {
        gsm: string;
        stretch: string;
        bestFor: string;
        highlights: string[];
      }
    >;
  };
  policies: {
    privacySummary: string;
    termsSummary: string;
    shippingSummary: string;
  };
}

export interface SiteSettings {
  logoUrl: string;
  whatsappNumber: string;
  contactPhone: string;
  contactEmail: string;
  announcementText: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroMediaMode: 'image' | 'video';
  heroVideoUrl: string;
  heroImages: string[];
  pageContent: PageContent;
}
