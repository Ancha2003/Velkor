import type { PageContent, SiteSettings } from './types';

export const DEFAULT_PAGE_CONTENT: PageContent = {
  home: {
    categoryTshirtsTitle: 'T-Shirts',
    categoryTshirtsTag: 'NS Terry · Lycra · Cotton',
    categoryTshirtsImage: '/src/assets/images/tshirt_ns_terry_black_1796622987939.jpg',
    categoryLowersTitle: 'Lowers / Track Pants',
    categoryLowersTag: 'NS Terry · Lycra · Cotton',
    categoryLowersImage: '/src/assets/images/lower_terry_charcoal_1796622989465.jpg',
    whyItems: [
      { title: 'Direct Factory Price', subtitle: '₹250 – ₹300 / Piece (+ GST)' },
      { title: 'Bulk Order Discount', subtitle: 'Min 6 Pcs · 10% Discount' },
      { title: 'Custom Branding', subtitle: 'Private Label Available' },
      { title: '6–10 Days Delivery', subtitle: '7-Day Defect Return · 7–10d Refund' },
    ],
  },
  about: {
    heading: 'T-Shirts & Lowers Factory in Basti, UP',
    description:
      'VELKOR manufactures and supplies wholesale T-Shirts and Lowers across four tested performance fabrics.',
    factoryImage: '/src/assets/images/hero_velkor_studio_1796622987566.jpg',
    cards: [
      {
        title: 'Dedicated Production',
        description: 'Specialized lines strictly for T-Shirts and Lowers.',
      },
      {
        title: '4 Tested Fabrics',
        description: 'NS Terry, 4-Way Lycra NS, Nylon Spandex Terry & Cotton.',
      },
      {
        title: 'Wholesale & Private Label',
        description: 'Direct factory stock or custom branding under your label.',
      },
    ],
    ctaHeading: 'Need bulk rates or samples?',
    ctaSubtext: 'Connect with our Basti factory team on call or WhatsApp.',
  },
  wholesale: {
    heading: 'Wholesale & Custom Manufacturing',
    description:
      'Factory-direct T-Shirts and Lowers starting from 6 pieces with 10% bulk discount + GST.',
    models: [
      {
        title: 'Bulk Wholesale',
        moq: 'Min 6 Pieces · 10% Discount (+ GST)',
        description: 'Ready VELKOR T-Shirts & Lowers across all 4 fabrics.',
      },
      {
        title: 'Private Label',
        moq: 'MOQ: 150 Pieces (+ GST)',
        description: 'Custom neck labels, chest/thigh prints & branded packing.',
      },
      {
        title: 'Custom Sportswear',
        moq: 'MOQ: 100+ Sets (+ GST)',
        description: 'Matching T-Shirt & Lower sets for teams, gyms & events.',
      },
    ],
    turnaroundNote:
      'Delivery: 6–10 days · Return/Replacement: 7 days (defective items only with unboxing video; 10% deduction on change of mind; refund in 7–10 working days).',
  },
  contact: {
    heading: 'Contact VELKOR',
    description: 'Reach our Basti factory desk for bulk orders or custom manufacturing.',
    factoryAddress:
      'Harraiya-Amari Road, Tiraha Ke Pass, Mahughat, Harraiya, Basti – 272155, Uttar Pradesh, India',
    businessHours: 'Mon – Sat · 9:30 AM – 7:00 PM IST',
  },
  fabrics: {
    heading: 'Fabric Collections',
    description: 'Choose any of our 4 wholesale fabrics to view GSM specs and styles.',
    specs: {
      'NS Terry': {
        gsm: '220 – 240 GSM',
        stretch: '2-Way Comfort',
        bestFor: 'Athletic T-shirts & structured track lowers',
        highlights: [
          'Breathable loop-back interior',
          'Retains shape after washes',
          'Ideal for screen & DTF prints',
        ],
      },
      '4-Way Lycra NS': {
        gsm: '190 – 210 GSM',
        stretch: '4-Way Stretch',
        bestFor: 'Gymwear & tapered lowers',
        highlights: [
          'Full 4-way stretch recovery',
          'Quick-dry lightweight feel',
          'Suited for active sportswear',
        ],
      },
      'Nylon Spandex Terry': {
        gsm: '240 – 260 GSM',
        stretch: 'Spandex Flex',
        bestFor: 'Heavy track pants & premium tees',
        highlights: [
          'Smooth nylon outer, soft terry inside',
          'Strong colorfastness',
          'Minimal wrinkling in transit',
        ],
      },
      Cotton: {
        gsm: '180 – 220 GSM',
        stretch: 'Natural Knit',
        bestFor: 'Everyday tees & lounge lowers',
        highlights: [
          'Soft bio-washed combed cotton',
          'High daily breathability',
          'Ready for embroidery & tags',
        ],
      },
    },
  },
  policies: {
    privacySummary:
      'Buyer contact details submitted through our enquiry forms are used solely to prepare GST quotations and coordinate order dispatch. We never share buyer data with third parties.',
    termsSummary:
      'All orders are billed with applicable GST. Bulk wholesale orders start from 6 pieces with a flat 10% bulk discount. Return/replacement applies within 7 days ONLY for defective products with parcel opening video proof. Change-of-mind returns carry a 10% deduction. Refunds process in 7 to 10 working days.',
    shippingSummary:
      'Pan-India delivery takes 6 to 10 days. Bulk orders (minimum 6 pieces, 10% discount) include applicable GST. Return/replacement within 7 days applies only to defective items supported by an unboxing video; change of mind has a 10% deduction, and refunds take 7 to 10 working days.',
  },
};

export const DEFAULT_SETTINGS: SiteSettings = {
  logoUrl: '',
  whatsappNumber: '919214071805',
  contactPhone: '+91 92140 71805',
  contactEmail: 'velkorgarments@gmail.com',
  announcementText:
    'Min 6 Pcs Bulk Order · 10% Bulk Discount (+ GST) · Delivery: 6–10 Days · 7-Day Defect Return',
  heroHeadline: 'VELKOR',
  heroSubheadline: 'T-Shirts & Lowers Manufacturer & Wholesaler',
  heroMediaMode: 'image',
  heroVideoUrl: '',
  heroImages: [
    '/src/assets/images/hero_velkor_studio_1796622987566.jpg',
    '/src/assets/images/tshirt_lycra_navy_1796622988703.jpg',
    '/src/assets/images/lower_lycra_olive_1796622988892.jpg',
  ],
  pageContent: DEFAULT_PAGE_CONTENT,
};
