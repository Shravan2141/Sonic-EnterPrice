import { Product, ProductGroupBundle, Category, LiveOrderStatus, ProductReview } from '@/types';

export interface BrandItem {
  id: string;
  name: string;
  slug: string;
  logo: string;
  description: string;
}

export const MOCK_BRANDS: BrandItem[] = [
  { id: 'brand-1', name: 'SonicTech', slug: 'sonictech', logo: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=300&auto=format&fit=crop&q=80', description: 'Enterprise CCTV & Precision Weighing' },
  { id: 'brand-2', name: 'HikVision', slug: 'hikvision', logo: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=300&auto=format&fit=crop&q=80', description: 'Global Security & Smart Surveillance' },
  { id: 'brand-3', name: 'Dahua', slug: 'dahua', logo: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=300&auto=format&fit=crop&q=80', description: 'AI Video Surveillance & NVR Systems' },
  { id: 'brand-4', name: 'Avery Weigh-Tronix', slug: 'avery', logo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300&auto=format&fit=crop&q=80', description: 'Heavy Industrial Platform Scales' },
  { id: 'brand-5', name: 'ZKTeco', slug: 'zkteco', logo: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=300&auto=format&fit=crop&q=80', description: 'AI Biometric & Attendance Terminals' },
  { id: 'brand-6', name: 'TallyPOS', slug: 'tallypos', logo: 'https://images.unsplash.com/photo-1556742049-0a67daf4005a?w=300&auto=format&fit=crop&q=80', description: 'Supermarket Billing & Thermal Scale' },
];

// Initial Seed Products for Sonic Enterprise (CCTV Cameras, Weighing Machines, Security & Biometrics)
export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    name: 'Sonic Vision 4K Ultra HD IP Bullet CCTV Camera',
    slug: 'sonic-vision-4k-ultra-hd-ip-bullet-cctv-camera',
    description: 'Professional 8MP 4K Ultra HD IP security camera with full color night vision, AI human & vehicle detection, IP67 weatherproof housing, and built-in two-way audio mic.',
    price: 4999,
    originalPrice: 7499,
    category: 'CCTV & Surveillance',
    categorySlug: 'cctv',
    brand: 'SonicTech',
    tags: ['4K Ultra HD', 'Color Night Vision', 'IP67 Weatherproof', 'AI Motion'],
    inStock: true,
    stockCount: 85,
    rating: 4.9,
    reviewCount: 184,
    isFeatured: true,
    isTrending: true,
    images: [
      {
        r2Key: 'products/cctv-bullet-1.jpg',
        cloudinaryUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=1000&auto=format&fit=crop&q=80',
        alt: 'Sonic Vision 4K IP Bullet Camera'
      }
    ],
    specifications: {
      'Resolution': '4K (3840 x 2160) 8 Megapixel',
      'Lens': '2.8mm Wide Angle (110° FOV)',
      'Night Vision': 'Full Color Smart IR up to 40 meters',
      'Storage': 'MicroSD up to 256GB / NVR Supported',
      'Weather Protection': 'IP67 Metal Alloy Housing',
      'Warranty': '3 Years Sonic Warranty'
    },
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-08-01T12:00:00Z'
  },
  {
    id: 'prod-002',
    name: 'Sonic Precision Heavy Industrial Weighing Scale (500kg)',
    slug: 'sonic-precision-heavy-industrial-weighing-scale-500kg',
    description: 'Heavy-duty industrial platform weighing scale with dual high-precision sensors, LED digital display, stainless steel top plate, rechargeable battery backup, and tare function.',
    price: 12999,
    originalPrice: 16999,
    category: 'Weighing Scales & Machines',
    categorySlug: 'weighing-scales',
    brand: 'Avery Weigh-Tronix',
    tags: ['Heavy Duty', '500kg Capacity', 'Stainless Steel', 'Rechargeable'],
    inStock: true,
    stockCount: 34,
    rating: 4.8,
    reviewCount: 92,
    isFeatured: true,
    isTrending: true,
    images: [
      {
        r2Key: 'products/industrial-scale-1.jpg',
        cloudinaryUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1000&auto=format&fit=crop&q=80',
        alt: 'Sonic Industrial Weighing Scale'
      }
    ],
    specifications: {
      'Max Capacity': '500 kg',
      'Accuracy': '50 grams',
      'Platform Size': '20" x 20" Heavy Gauge Stainless Steel',
      'Display': 'Dual Green LED Display (Front & Back)',
      'Battery Backup': 'Up to 48 Hours Continuous Run',
      'Warranty': '2 Years Official Warranty'
    },
    createdAt: '2026-02-10T10:00:00Z',
    updatedAt: '2026-08-02T12:00:00Z'
  },
  {
    id: 'prod-003',
    name: 'Sonic 360° Wireless PTZ Smart Dome Security Camera',
    slug: 'sonic-360-wireless-ptz-smart-dome-security-camera',
    description: 'Pan-Tilt-Zoom outdoor smart WiFi dome camera with 360° auto-tracking coverage, 5MP Super HD clarity, spotlight siren alarm, and cloud/SD recording.',
    price: 3499,
    originalPrice: 4999,
    category: 'CCTV & Surveillance',
    categorySlug: 'cctv',
    tags: ['PTZ 360°', 'WiFi Camera', 'Auto Motion Tracking', 'Siren Alarm'],
    inStock: true,
    stockCount: 110,
    rating: 4.7,
    reviewCount: 215,
    isFeatured: false,
    isTrending: true,
    images: [
      {
        r2Key: 'products/ptz-dome-1.jpg',
        cloudinaryUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=1000&auto=format&fit=crop&q=80',
        alt: 'Sonic 360 PTZ Dome Camera'
      }
    ],
    specifications: {
      'Resolution': '5MP Super HD (2560 x 1920)',
      'Pan / Tilt': '355° Horizontal, 90° Vertical',
      'Connectivity': 'WiFi 2.4GHz / RJ45 Ethernet',
      'Audio': 'Two-Way Noise-Cancelling Mic & Speaker'
    },
    createdAt: '2026-03-01T10:00:00Z',
    updatedAt: '2026-08-03T12:00:00Z'
  },
  {
    id: 'prod-004',
    name: 'Sonic BioPass AI Facial & Fingerprint Biometric Terminal',
    slug: 'sonic-biopass-ai-facial-fingerprint-biometric-terminal',
    description: 'Enterprise time attendance & door access control system featuring AI optical face recognition (0.2s speed), live finger scanner, RFID card reader, and free desktop/cloud attendance software.',
    price: 8499,
    originalPrice: 11999,
    category: 'Biometric Access & Attendance',
    categorySlug: 'biometrics',
    tags: ['Face Recognition', 'Fingerprint', 'Door Lock Access', 'Attendance Software'],
    inStock: true,
    stockCount: 45,
    rating: 4.9,
    reviewCount: 168,
    isFeatured: true,
    isTrending: false,
    images: [
      {
        r2Key: 'products/biometric-1.jpg',
        cloudinaryUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1000&auto=format&fit=crop&q=80',
        alt: 'Sonic Biometric Access Terminal'
      }
    ],
    specifications: {
      'Face Capacity': '3,000 Faces',
      'Fingerprint Capacity': '5,000 Templates',
      'Log Capacity': '200,000 Transactions',
      'Verification Speed': '< 0.2 Seconds',
      'Communication': 'TCP/IP Ethernet, USB Host, WiFi'
    },
    createdAt: '2026-03-12T10:00:00Z',
    updatedAt: '2026-08-04T12:00:00Z'
  },
  {
    id: 'prod-005',
    name: 'Sonic Electronic Retail Counter Scale with Thermal Printer (30kg)',
    slug: 'sonic-electronic-retail-counter-scale-thermal-printer-30kg',
    description: 'Commercial retail weighing machine for grocery shops, supermarkets, and sweet shops. Features built-in thermal receipt printer, barcode generator, price computing keyboard, and dual LCD pole display.',
    price: 15499,
    originalPrice: 19999,
    category: 'Weighing Scales & Machines',
    categorySlug: 'weighing-scales',
    tags: ['Barcode Printing', 'Price Computing', 'Retail Billing', 'Dual Pole Display'],
    inStock: true,
    stockCount: 22,
    rating: 4.8,
    reviewCount: 78,
    isFeatured: false,
    isTrending: true,
    images: [
      {
        r2Key: 'products/retail-scale-1.jpg',
        cloudinaryUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1000&auto=format&fit=crop&q=80',
        alt: 'Sonic Retail Billing Scale'
      }
    ],
    specifications: {
      'Capacity / Graduation': '30kg / 2g',
      'Printer': '58mm Thermal Printer (Receipts & Barcode Labels)',
      'PLU Memory': '10,000 Direct Price Keys',
      'Interface': 'RS232, USB, Cash Drawer Port'
    },
    createdAt: '2026-04-05T10:00:00Z',
    updatedAt: '2026-08-05T12:00:00Z'
  },
  {
    id: 'prod-006',
    name: 'Sonic Heavy Duty Crane Hanging Scale (1000kg / 1 Ton)',
    slug: 'sonic-heavy-duty-crane-hanging-scale-1000kg-1-ton',
    description: 'Cast aluminum alloy crane hanging scale with wireless remote control, ultra-bright red LED display, rotatable steel shackle hook, and overload protection alarm for steel yards and warehouses.',
    price: 9999,
    originalPrice: 13999,
    category: 'Industrial Security & Billing',
    categorySlug: 'industrial',
    tags: ['1 Ton Capacity', 'Remote Control', 'Crane Hook Scale', 'Cast Aluminum'],
    inStock: true,
    stockCount: 18,
    rating: 4.9,
    reviewCount: 64,
    isFeatured: false,
    isTrending: false,
    images: [
      {
        r2Key: 'products/crane-scale-1.jpg',
        cloudinaryUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1000&auto=format&fit=crop&q=80',
        alt: 'Sonic Crane Hanging Scale'
      }
    ],
    specifications: {
      'Max Load': '1000 kg (1 Ton)',
      'Hook Material': 'Heavy Duty 360° Swivel Alloy Hook',
      'Remote Distance': 'Up to 20 meters Wireless Control',
      'Display': '1.5" High Contrast Red LED'
    },
    createdAt: '2026-04-20T10:00:00Z',
    updatedAt: '2026-08-05T12:00:00Z'
  }
];

export const MOCK_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: '4K CCTV & Surveillance',
    slug: 'cctv',
    description: '4K IP bullet cameras, 360° PTZ domes, DVR/NVR kits, and color night-vision security.',
    imageUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&auto=format&fit=crop&q=80',
    itemCount: 48
  },
  {
    id: 'cat-2',
    name: 'Industrial Platform Scales',
    slug: 'weighing-scales',
    description: 'Heavy-duty 500kg platform scales, stainless steel tabletop & precision digital scales.',
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
    itemCount: 36
  },
  {
    id: 'cat-3',
    name: 'Biometric Access & Attendance',
    slug: 'biometrics',
    description: 'AI facial recognition terminals, fingerprint door locks, and card attendance systems.',
    imageUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&auto=format&fit=crop&q=80',
    itemCount: 22
  },
  {
    id: 'cat-4',
    name: 'Retail Barcode & Billing',
    slug: 'billing-counter',
    description: 'Thermal receipt billing printers, electronic counter scales, and barcode scanners.',
    imageUrl: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?w=800&auto=format&fit=crop&q=80',
    itemCount: 29
  },
  {
    id: 'cat-5',
    name: 'Heavy Crane Scales',
    slug: 'crane-scales',
    description: 'Overhead wireless crane scales, heavy steel load cell hooks, and foundry scales.',
    imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&auto=format&fit=crop&q=80',
    itemCount: 18
  }
];

export const MOCK_REVIEWS: ProductReview[] = [
  {
    id: 'rev-1',
    productId: 'prod-001',
    userName: 'Rajesh Kumar',
    rating: 5,
    comment: 'Installed 8 Sonic 4K cameras in our warehouse. The color night vision is super clear even in pitch darkness. Highly reliable security system!',
    createdAt: '2026-07-28T14:30:00Z',
    verifiedPurchase: true
  },
  {
    id: 'rev-2',
    productId: 'prod-002',
    userName: 'Suresh Patel (Patel Logistics)',
    rating: 5,
    comment: 'The 500kg platform weighing scale is very accurate. Battery backup lasts 2 days straight in our transport godown.',
    createdAt: '2026-08-01T09:15:00Z',
    verifiedPurchase: true
  },
  {
    id: 'rev-3',
    productId: 'prod-004',
    userName: 'Priya Sharma (HR Director)',
    rating: 5,
    comment: 'Biometric face recognition works in a fraction of a second. Attendance software report generation saved hours every month.',
    createdAt: '2026-08-03T18:45:00Z',
    verifiedPurchase: true
  }
];

export async function getBundledCatalog(): Promise<ProductGroupBundle[]> {
  const groupedMap = MOCK_PRODUCTS.reduce((acc, prod) => {
    if (!acc[prod.categorySlug]) {
      acc[prod.categorySlug] = [];
    }
    acc[prod.categorySlug].push(prod);
    return acc;
  }, {} as Record<string, Product[]>);

  return Object.keys(groupedMap).map((catSlug) => ({
    id: `bundle-${catSlug}`,
    categorySlug: catSlug,
    productCount: groupedMap[catSlug].length,
    lastUpdated: new Date().toISOString(),
    products: groupedMap[catSlug]
  }));
}

export async function getAllProducts(): Promise<Product[]> {
  return MOCK_PRODUCTS;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const found = MOCK_PRODUCTS.find((p) => p.slug === slug || p.id === slug);
  return found || null;
}

export async function upsertProductInFirestore(productData: Partial<Product>): Promise<Product> {
  const existingIndex = MOCK_PRODUCTS.findIndex((p) => p.id === productData.id);
  const now = new Date().toISOString();

  if (existingIndex >= 0) {
    const updated: Product = {
      ...MOCK_PRODUCTS[existingIndex],
      ...productData,
      updatedAt: now,
    };
    MOCK_PRODUCTS[existingIndex] = updated;
    return updated;
  } else {
    const newProduct: Product = {
      id: productData.id || `prod-${Date.now()}`,
      name: productData.name || 'Sonic 4K Security Camera',
      slug: productData.slug || `sonic-product-${Date.now()}`,
      description: productData.description || 'High performance CCTV surveillance and weighing equipment.',
      price: productData.price || 4999,
      originalPrice: productData.originalPrice || 6999,
      category: productData.category || 'CCTV & Surveillance',
      categorySlug: productData.categorySlug || 'cctv',
      tags: productData.tags || ['New', 'Sonic Enterprise'],
      inStock: productData.inStock ?? true,
      stockCount: productData.stockCount ?? 30,
      rating: productData.rating || 5.0,
      reviewCount: productData.reviewCount || 1,
      isFeatured: productData.isFeatured || false,
      isTrending: productData.isTrending || true,
      images: productData.images || [
        {
          r2Key: 'products/sample.jpg',
          cloudinaryUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=1000&auto=format&fit=crop&q=80',
          alt: productData.name || 'Sonic Camera Image'
        }
      ],
      specifications: productData.specifications || { 'Warranty': '3 Years Sonic Warranty' },
      createdAt: now,
      updatedAt: now,
    };
    MOCK_PRODUCTS.unshift(newProduct);
    return newProduct;
  }
}

const LIVE_ORDERS_CACHE: Record<string, LiveOrderStatus> = {};

export async function getLiveOrderStatus(orderId: string): Promise<LiveOrderStatus> {
  if (LIVE_ORDERS_CACHE[orderId]) {
    return LIVE_ORDERS_CACHE[orderId];
  }

  const defaultStatus: LiveOrderStatus = {
    orderId,
    customerName: 'Aarav Patel',
    customerEmail: 'aarav.patel@example.com',
    status: 'PROCESSING',
    currentStep: 2,
    trackingNumber: 'SONIC-EXP-894201',
    estimatedDelivery: 'Express Doorstep Delivery by Tomorrow',
    updatedAt: new Date().toISOString(),
    timeline: [
      {
        title: 'Order Verified',
        description: 'Payment confirmed. Security inspection completed.',
        timestamp: new Date(Date.now() - 3600000 * 4).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        completed: true,
      },
      {
        title: 'Order Processing',
        description: 'Items calibrated, tested and packed in shock-proof protection.',
        timestamp: new Date(Date.now() - 3600000 * 2).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        completed: true,
      },
      {
        title: 'Dispatched via Express Logistics',
        description: 'Handed over to Sonic Express Logistics Center.',
        timestamp: 'Pending',
        completed: false,
      },
      {
        title: 'Out for Doorstep Delivery',
        description: 'Service engineer assigned for delivery & setup.',
        timestamp: 'Pending',
        completed: false,
      },
    ],
  };

  LIVE_ORDERS_CACHE[orderId] = defaultStatus;
  return defaultStatus;
}

export async function updateLiveOrderStatus(
  orderId: string,
  newStatus: LiveOrderStatus['status'],
  step: number
): Promise<LiveOrderStatus> {
  const current = await getLiveOrderStatus(orderId);
  current.status = newStatus;
  current.currentStep = step;
  current.updatedAt = new Date().toISOString();

  current.timeline = current.timeline.map((t, idx) => ({
    ...t,
    completed: idx < step,
    timestamp: idx < step && t.timestamp === 'Pending' ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : t.timestamp
  }));

  LIVE_ORDERS_CACHE[orderId] = current;
  return current;
}
