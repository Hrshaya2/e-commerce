import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding ElectroDealz.lk database...');

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.waitlistEntry.deleteMany();
  await prisma.review.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.warrantyClaim.deleteMany();

  // 1. Categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Smartwatches & Bands',
        slug: 'smartwatches',
        description: 'AMOLED Bluetooth calling watches, GPS sports trackers & fitness bands.',
        icon: 'Watch',
        sortOrder: 1,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Wireless Earbuds & Headphones',
        slug: 'earbuds-audio',
        description: 'Active Noise Cancelling TWS earbuds and Hi-Res over-ear headphones.',
        icon: 'Headphones',
        sortOrder: 2,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Bluetooth Speakers',
        slug: 'speakers',
        description: 'Waterproof portable party speakers and desktop soundbars.',
        icon: 'Speaker',
        sortOrder: 3,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Power Banks & GaN Chargers',
        slug: 'power-chargers',
        description: 'High-wattage PD laptop power banks, MagSafe packs & GaN fast chargers.',
        icon: 'BatteryCharging',
        sortOrder: 4,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Smart Home, TV & Wi-Fi',
        slug: 'smart-home-routers',
        description: '4K Google TV streaming sticks, Wi-Fi 6 routers & smart security.',
        icon: 'Wifi',
        sortOrder: 5,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Creator & Mobile Gear',
        slug: 'accessories',
        description: '3-axis smartphone gimbals, wireless mics, hubs & rugged cables.',
        icon: 'Camera',
        sortOrder: 6,
      },
    }),
  ]);

  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c.id]));

  // 2. Brands
  const brands = await Promise.all([
    prisma.brand.create({ data: { name: 'Anker Soundcore', slug: 'anker', featured: true } }),
    prisma.brand.create({ data: { name: 'Amazfit', slug: 'amazfit', featured: true } }),
    prisma.brand.create({ data: { name: 'JBL', slug: 'jbl', featured: true } }),
    prisma.brand.create({ data: { name: 'Xiaomi', slug: 'xiaomi', featured: true } }),
    prisma.brand.create({ data: { name: 'Baseus', slug: 'baseus', featured: true } }),
    prisma.brand.create({ data: { name: 'Kieslect', slug: 'kieslect', featured: true } }),
    prisma.brand.create({ data: { name: 'TP-Link', slug: 'tp-link', featured: true } }),
    prisma.brand.create({ data: { name: 'DJI', slug: 'dji', featured: true } }),
  ]);

  const brandMap = Object.fromEntries(brands.map((b) => [b.slug, b.id]));
  const flashEnds = new Date(Date.now() + 36 * 60 * 60 * 1000);

  // 3. Products
  const productsData = [
    {
      name: 'Anker Soundcore R50i NC Adaptive ANC Wireless Earbuds',
      slug: 'anker-soundcore-r50i-nc-earbuds',
      sku: 'ANK-R50INC-BLK',
      shortDescription: '42dB Adaptive ANC, 10mm BassUp drivers, 45H playtime & built-in phone stand case.',
      description:
        'Experience flagship noise cancellation at an unbeatable price. The Anker Soundcore R50i NC features 42dB Adaptive Active Noise Cancelling, 4-mic AI clear calls, Bluetooth 5.4 multipoint connection, and a clever 2-in-1 charging case that doubles as a mobile phone stand.',
      price: 9500,
      salePrice: 7490,
      costPrice: 5400,
      stock: 34,
      warrantyMonths: 12,
      bnplEligible: true,
      isFeatured: true,
      isFlashDeal: true,
      flashDealEndsAt: flashEnds,
      rating: 4.9,
      reviewCount: 48,
      categoryId: catMap['earbuds-audio'],
      brandId: brandMap['anker'],
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=900&q=80',
      ]),
      specs: JSON.stringify({
        'Noise Cancellation': '42dB Adaptive ANC + Transparency Mode',
        'Battery Life': 'Up to 10H (45H with Case)',
        'Bluetooth Version': 'Bluetooth 5.4 (Multipoint)',
        'Water Resistance': 'IP54 Dust & Sweat Resistant',
        'Fast Charge': '10 Mins = 2 Hours Playtime',
        'Driver Size': '10mm Bio-Cellulose BassUp',
      }),
      variants: [
        { name: 'Midnight Black', colorHex: '#111827', sku: 'ANK-R50INC-BLK', stock: 18 },
        { name: 'Glacier Blue', colorHex: '#38bdf8', sku: 'ANK-R50INC-BLU', stock: 10 },
        { name: 'Chalk White', colorHex: '#f8fafc', sku: 'ANK-R50INC-WHT', stock: 6 },
      ],
    },
    {
      name: 'Amazfit Bip 5 Unity 1.91" Bluetooth Calling Smartwatch',
      slug: 'amazfit-bip-5-unity-smartwatch',
      sku: 'AMZ-BIP5U-CHR',
      shortDescription: 'Stainless steel frame, 1.91" ultra-large display, Zepp OS 3.0 & 11-day battery.',
      description:
        'Built with a sleek stainless steel middle frame, the Amazfit Bip 5 Unity delivers crystal-clear Bluetooth phone calls, 120+ sports modes, 24/7 heart rate & SpO2 tracking, and seamless Zepp OS 3.0 downloadable mini-apps with up to 11 days of battery life.',
      price: 22900,
      salePrice: 18490,
      costPrice: 14200,
      stock: 19,
      warrantyMonths: 12,
      bnplEligible: true,
      isFeatured: true,
      isFlashDeal: true,
      flashDealEndsAt: flashEnds,
      rating: 4.8,
      reviewCount: 31,
      categoryId: catMap['smartwatches'],
      brandId: brandMap['amazfit'],
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
      ]),
      specs: JSON.stringify({
        Display: '1.91" High-Res LCD Touchscreen',
        'Bluetooth Calling': 'Supported (Built-in Mic & Speaker)',
        'Battery Life': 'Up to 11 Days Typical / 26 Days Saver',
        'Water Resistance': 'IP68 Rated',
        'Sports Modes': '120+ Workout Modes',
        Compatibility: 'Android 7.0+ & iOS 14.0+',
      }),
      variants: [
        { name: 'Charcoal Black', colorHex: '#1f2937', sku: 'AMZ-BIP5U-CHR', stock: 12 },
        { name: 'Lunar Grey', colorHex: '#9ca3af', sku: 'AMZ-BIP5U-GRY', stock: 7 },
      ],
    },
    {
      name: 'JBL Flip 6 Portable Waterproof Bluetooth Speaker',
      slug: 'jbl-flip-6-waterproof-speaker',
      sku: 'JBL-FLIP6-BLK',
      shortDescription: '30W JBL Original Pro Sound, IP67 waterproof & dustproof, 12H playtime + PartyBoost.',
      description:
        'Bold sound for every adventure. The genuine JBL Flip 6 packs a 2-way speaker system with a racetrack-shaped woofer, separate tweeter, and dual pumping passive radiators. IP67 waterproof and dustproof so you can bring your speaker to the pool or beach worry-free.',
      price: 42500,
      salePrice: 36900,
      costPrice: 29500,
      stock: 14,
      warrantyMonths: 12,
      bnplEligible: true,
      isFeatured: true,
      isFlashDeal: false,
      rating: 5.0,
      reviewCount: 64,
      categoryId: catMap['speakers'],
      brandId: brandMap['jbl'],
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=900&q=80',
      ]),
      specs: JSON.stringify({
        'Output Power': '30W RMS (20W Woofer + 10W Tweeter)',
        'Battery Life': 'Up to 12 Hours Playtime',
        'Water Resistance': 'IP67 Waterproof & Dustproof',
        'Bluetooth Version': 'Bluetooth 5.1 + JBL PartyBoost',
        'Charging Port': 'USB-C with Charging Protection',
        Weight: '550g',
      }),
      variants: [
        { name: 'Midnight Black', colorHex: '#0f172a', sku: 'JBL-FLIP6-BLK', stock: 8 },
        { name: 'Ocean Blue', colorHex: '#1d4ed8', sku: 'JBL-FLIP6-BLU', stock: 6 },
      ],
    },
    {
      name: 'Baseus Blade 20000mAh 100W PD Laptop Digital Power Bank',
      slug: 'baseus-blade-20000mah-100w-power-bank',
      sku: 'BAS-BLADE-100W',
      shortDescription: 'Ultra-slim 18mm laptop power bank with smart LED wattage & remaining-time display.',
      description:
        'Designed to slip effortlessly next to your MacBook or ultrabook, the Baseus Blade delivers full 100W USB-C Power Delivery output, dual USB-C + dual USB-A ports, and a real-time digital readout showing voltage, wattage, and exact charging time remaining.',
      price: 24500,
      salePrice: 19900,
      costPrice: 15100,
      stock: 11,
      warrantyMonths: 6,
      bnplEligible: true,
      isFeatured: true,
      isFlashDeal: true,
      flashDealEndsAt: flashEnds,
      rating: 4.9,
      reviewCount: 29,
      categoryId: catMap['power-chargers'],
      brandId: brandMap['baseus'],
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80',
      ]),
      specs: JSON.stringify({
        Capacity: '20,000mAh / 74Wh (Airline Safe)',
        'Max Output': '100W USB-C PD 3.0 PPS',
        Ports: '2x USB-C (100W) + 2x USB-A (30W)',
        'Self-Recharge': '65W Fast Input (Full in 90 Mins)',
        Display: 'Smart Status LED (%, Watts, Mins Remaining)',
        Thickness: 'Ultra-Slim 18mm Profile',
      }),
      variants: [{ name: 'Matte Black', colorHex: '#18181b', sku: 'BAS-BLADE-100W', stock: 11 }],
    },
    {
      name: 'Xiaomi Smart Band 9 60Hz AMOLED Fitness Band',
      slug: 'xiaomi-smart-band-9',
      sku: 'XIA-BAND9-BLK',
      shortDescription: '1200-nit 60Hz AMOLED display, aluminum alloy frame & 21-day marathon battery.',
      description:
        'Xiaomi Smart Band 9 upgrades to a sandblasted aluminum alloy frame, ultra-bright 1200-nit 60Hz AMOLED pill screen, linear vibration motor, upgraded heart-rate & sleep accuracy, and an incredible 21-day battery life.',
      price: 14900,
      salePrice: 11990,
      costPrice: 8900,
      stock: 27,
      warrantyMonths: 6,
      bnplEligible: true,
      isFeatured: true,
      isFlashDeal: false,
      rating: 4.9,
      reviewCount: 52,
      categoryId: catMap['smartwatches'],
      brandId: brandMap['xiaomi'],
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1557438159-51eec7a6c9e8?auto=format&fit=crop&w=900&q=80',
      ]),
      specs: JSON.stringify({
        Display: '1.62" 60Hz AMOLED (1200 nits peak)',
        'Battery Life': 'Up to 21 Days (9 Days AOD)',
        'Water Resistance': '5ATM Swimproof (50m)',
        'Body Material': 'Aluminum Alloy Frame',
        'Bluetooth Version': 'Bluetooth 5.4',
        Weight: '15.8g (without strap)',
      }),
      variants: [
        { name: 'Midnight Black', colorHex: '#111827', sku: 'XIA-BAND9-BLK', stock: 15 },
        { name: 'Glacier Silver', colorHex: '#e2e8f0', sku: 'XIA-BAND9-SLV', stock: 7 },
        { name: 'Mystic Rose', colorHex: '#f4afab', sku: 'XIA-BAND9-PNK', stock: 5 },
      ],
    },
    {
      name: 'Anker Soundcore Space One LDAC Wireless ANC Headphones',
      slug: 'anker-soundcore-space-one-headphones',
      sku: 'ANK-SPACE1-BLK',
      shortDescription: '2X stronger voice reduction ANC, LDAC Hi-Res Wireless audio & 55H battery.',
      description:
        'Escape unwanted distractions with Soundcore Space One. Engineered to reduce human voices up to 2X more effectively, paired with 40mm dynamic customized drivers supporting LDAC Hi-Res Wireless Audio, 8-degree floating earcups, and 55 hours of listening.',
      price: 34900,
      salePrice: 28900,
      costPrice: 22000,
      stock: 9,
      warrantyMonths: 18,
      bnplEligible: true,
      isFeatured: true,
      isFlashDeal: false,
      rating: 4.9,
      reviewCount: 24,
      categoryId: catMap['earbuds-audio'],
      brandId: brandMap['anker'],
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80',
      ]),
      specs: JSON.stringify({
        'Noise Cancellation': 'Adaptive ANC (98% Noise Reduction)',
        'Audio Codec': 'LDAC Hi-Res Wireless, AAC, SBC',
        'Battery Life': '40H (ANC On) / 55H (ANC Off)',
        'Bluetooth Version': 'Bluetooth 5.3 + Multipoint + AUX',
        'Fast Charge': '5 Mins = 4 Hours Playtime',
        'Wearing Detection': 'Auto Pause When Removed',
      }),
      variants: [
        { name: 'Jet Black', colorHex: '#09090b', sku: 'ANK-SPACE1-BLK', stock: 5 },
        { name: 'Latte Cream', colorHex: '#fef3c7', sku: 'ANK-SPACE1-CRM', stock: 4 },
      ],
    },
    {
      name: 'Baseus GaN5 Pro 65W 3-Port Fast Wall Charger + 100W Cable',
      slug: 'baseus-gan5-pro-65w-charger',
      sku: 'BAS-GAN5-65W',
      shortDescription: 'Compact GaN5 3-port fast charger for MacBook, iPhone 16, Samsung S24 & iPad.',
      description:
        'Replace three bulky bricks with one palm-sized Baseus GaN5 Pro 65W wall charger. Simultaneously fast-charge your laptop and smartphone with BPS II smart power allocation and BCT temperature protection. Includes a 100W Type-C to Type-C cable in the box.',
      price: 9900,
      salePrice: 7890,
      costPrice: 5500,
      stock: 42,
      warrantyMonths: 6,
      bnplEligible: true,
      isFeatured: false,
      isFlashDeal: true,
      flashDealEndsAt: flashEnds,
      rating: 4.8,
      reviewCount: 37,
      categoryId: catMap['power-chargers'],
      brandId: brandMap['baseus'],
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80',
      ]),
      specs: JSON.stringify({
        'Max Output': '65W GaN5 Fast Charging',
        Ports: '2x USB-C + 1x USB-A',
        'Included Cable': '1m 100W USB-C to USB-C Cable',
        Protocols: 'PD 3.0, QC 4+, Samsung AFC/PPS',
        'Plug Type': 'UK 3-Pin / EU Compatible',
        Weight: '120g',
      }),
      variants: [],
    },
    {
      name: 'Xiaomi TV Box S (2nd Gen) 4K Ultra HD Google TV Media Streamer',
      slug: 'xiaomi-tv-box-s-2nd-gen-4k',
      sku: 'XIA-TVBOX-4K2',
      shortDescription: 'Official Google TV, Dolby Vision, HDR10+, Dolby Atmos & Chromecast Built-in.',
      description:
        'Turn any TV or monitor into a blazing-fast 4K Smart TV. Powered by official Google TV with Netflix, YouTube, Prime Video, Dialog ViU compatibility, Dolby Vision & Dolby Atmos cinema sound, plus a 360-degree Bluetooth Google Assistant voice remote.',
      price: 23500,
      salePrice: 19490,
      costPrice: 15600,
      stock: 16,
      warrantyMonths: 6,
      bnplEligible: true,
      isFeatured: true,
      isFlashDeal: false,
      rating: 4.9,
      reviewCount: 41,
      categoryId: catMap['smart-home-routers'],
      brandId: brandMap['xiaomi'],
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=80',
      ]),
      specs: JSON.stringify({
        Resolution: '4K Ultra HD (60fps) + Dolby Vision / HDR10+',
        OS: 'Official Google TV + Chromecast Built-in',
        Audio: 'Dolby Atmos & DTS-HD',
        Connectivity: 'Dual-Band Wi-Fi, Bluetooth 5.2, HDMI 2.1, USB 2.0',
        Memory: '2GB RAM + 8GB Storage',
        Remote: 'Bluetooth Voice Remote with Dedicated Shortcuts',
      }),
      variants: [],
    },
    {
      name: 'Kieslect Kr Pro 2 1.43" FHD AMOLED Calling Smartwatch',
      slug: 'kieslect-kr-pro-2-smartwatch',
      sku: 'KIE-KRPRO2-BLK',
      shortDescription: 'Rotating crown, dual straps in box, Always-On AMOLED & clear Bluetooth calls.',
      description:
        'Crafted with a high-gloss metallic body and tactile navigation crown, the Kieslect Kr Pro 2 includes both a magnetic strap and sport silicone strap right inside the box, alongside a vivid 1.43" Always-On AMOLED display.',
      price: 26500,
      salePrice: 21500,
      costPrice: 16000,
      stock: 13,
      warrantyMonths: 12,
      bnplEligible: true,
      isFeatured: false,
      isFlashDeal: false,
      rating: 4.7,
      reviewCount: 19,
      categoryId: catMap['smartwatches'],
      brandId: brandMap['kieslect'],
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80',
      ]),
      specs: JSON.stringify({
        Display: '1.43" Ultra FHD AMOLED + Always-On Display',
        'Straps Included': '2 Straps in Box (Magnetic + Silicone)',
        'Bluetooth Calling': '2-in-1 Core Calling Chip',
        'Water Resistance': 'IP68 Waterproof',
        'Health Sensors': '24H Heart Rate, SpO2, Stress & Sleep',
      }),
      variants: [],
    },
    {
      name: 'TP-Link Archer AX23 AX1800 Dual-Band Wi-Fi 6 Gigabit Router',
      slug: 'tp-link-archer-ax23-wifi-6-router',
      sku: 'TPL-AX23-V1',
      shortDescription: '1.8 Gbps Wi-Fi 6 speed, 4 high-gain antennas, OneMesh & SLT Fibre ready.',
      description:
        'Upgrade your home or office SLT Fibre / Dialog broadband setup to next-gen Wi-Fi 6. Archer AX23 delivers 1201 Mbps on 5GHz + 574 Mbps on 2.4GHz, OFDMA low-latency streaming, full Gigabit WAN/LAN ports, and WPA3 security backed by a 2-year warranty.',
      price: 24900,
      salePrice: 20900,
      costPrice: 16500,
      stock: 8,
      warrantyMonths: 24,
      bnplEligible: true,
      isFeatured: false,
      isFlashDeal: false,
      rating: 4.9,
      reviewCount: 22,
      categoryId: catMap['smart-home-routers'],
      brandId: brandMap['tp-link'],
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=900&q=80',
      ]),
      specs: JSON.stringify({
        'Wi-Fi Standard': 'Wi-Fi 6 (802.11ax) AX1800',
        Speed: '1201 Mbps (5 GHz) + 574 Mbps (2.4 GHz)',
        'Ethernet Ports': '1x Gigabit WAN + 4x Gigabit LAN',
        Antennas: '4x Fixed High-Performance Beamforming',
        'Mesh Support': 'TP-Link EasyMesh / OneMesh Compatible',
      }),
      variants: [],
    },
    {
      name: 'DJI Osmo Mobile 6 3-Axis Smartphone Gimbal Stabilizer',
      slug: 'dji-osmo-mobile-6-gimbal',
      sku: 'DJI-OM6-GRY',
      shortDescription: 'Built-in extension rod, ActiveTrack 6.0, magnetic quick-release & status panel.',
      description:
        'Capture buttery-smooth cinematic reels, vlogs, and travel footage on iPhone or Android. Features quick-launch unfolding, built-in selfie extension rod, side focus/zoom wheel, and DJI ActiveTrack 6.0 subject tracking.',
      price: 54000,
      salePrice: 47900,
      costPrice: 39800,
      stock: 0, // Out of stock to showcase Waitlist feature!
      warrantyMonths: 12,
      bnplEligible: true,
      isFeatured: true,
      isFlashDeal: false,
      rating: 4.9,
      reviewCount: 17,
      categoryId: catMap['accessories'],
      brandId: brandMap['dji'],
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
      ]),
      specs: JSON.stringify({
        Stabilization: '3-Axis Motorized Gimbal',
        'Extension Rod': 'Built-in 215mm Telescopic Rod',
        Tracking: 'DJI ActiveTrack 6.0',
        'Battery Life': 'Approx. 6.5 Hours',
        Weight: '309g Foldable Design',
      }),
      variants: [],
    },
  ];

  const createdProducts = [];
  for (const item of productsData) {
    const { variants, ...prodFields } = item;
    const created = await prisma.product.create({
      data: {
        ...prodFields,
        variants: variants.length
          ? {
              create: variants,
            }
          : undefined,
      },
    });
    createdProducts.push(created);
  }

  // 4. Reviews
  await prisma.review.createMany({
    data: [
      {
        productId: createdProducts[0].id,
        customerName: 'Kasun Perera (Colombo 05)',
        rating: 5,
        comment: 'Ordered at 10:30 AM using Koko Pay and received same-day in Havelock Town by 4 PM! 100% genuine Soundcore seal, ANC is shockingly good for Rs. 7,490.',
        verified: true,
      },
      {
        productId: createdProducts[0].id,
        customerName: 'Nadeesha Silva (Kandy)',
        rating: 5,
        comment: 'Delivered to Kandy in 2 days neatly bubble-wrapped with the official 1-year warranty card.',
        verified: true,
      },
      {
        productId: createdProducts[2].id,
        customerName: 'Shehan Fernando (Mount Lavinia)',
        rating: 5,
        comment: 'Checked serial number on JBL Portable app — 100% authentic Flip 6. Paid in 3 Mintpay installments effortlessly.',
        verified: true,
      },
    ],
  });

  // 5. Waitlist sample on out-of-stock DJI Osmo Mobile 6
  const djiProduct = createdProducts.find((p) => p.slug === 'dji-osmo-mobile-6-gimbal');
  if (djiProduct) {
    await prisma.waitlistEntry.createMany({
      data: [
        { productId: djiProduct.id, email: 'dinuka.creator@gmail.com', phone: '0774123987' },
        { productId: djiProduct.id, email: 'amaya.vlogs@gmail.com', phone: '0718892341' },
      ],
    });
  }

  // 6. Coupons
  await prisma.coupon.createMany({
    data: [
      {
        code: 'DEALZ10',
        description: '10% off orders above LKR 10,000 (Max LKR 2,500)',
        discountType: 'PERCENTAGE',
        discountValue: 10,
        minOrderAmount: 10000,
        maxDiscount: 2500,
        isActive: true,
        usageCount: 14,
      },
      {
        code: 'WELCOME500',
        description: 'Flat LKR 500 off your first gadget order over LKR 5,000',
        discountType: 'FIXED',
        discountValue: 500,
        minOrderAmount: 5000,
        isActive: true,
        usageCount: 28,
      },
    ],
  });

  // 7. Hero Banners
  await prisma.banner.createMany({
    data: [
      {
        title: 'Next-Gen Audio & Smartwatches at Sri Lanka’s Best Prices',
        subtitle: '100% Genuine Anker, JBL, Amazfit & Xiaomi gear. Split any order into 3x 0% installments with Koko, Mintpay, or Payzy.',
        badgeText: 'SAME-DAY COLOMBO EXPRESS DELIVERY',
        ctaText: 'Shop Flash Deals',
        ctaLink: '/shop?flash=true',
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
        bgGradient: 'from-slate-950 via-blue-950 to-indigo-950',
        sortOrder: 1,
        isActive: true,
      },
      {
        title: 'Power Through Outages & Travel with 100W GaN Tech',
        subtitle: 'Ultra-slim Baseus Laptop Power Banks & Multi-Port GaN5 Fast Chargers backed by direct replacement warranty.',
        badgeText: 'UP TO 25% OFF POWER GEAR',
        ctaText: 'Explore Power & Chargers',
        ctaLink: '/shop?category=power-chargers',
        imageUrl: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=1000&q=80',
        bgGradient: 'from-zinc-950 via-emerald-950 to-slate-950',
        sortOrder: 2,
        isActive: true,
      },
    ],
  });

  // 8. Sample Orders
  await prisma.order.create({
    data: {
      orderNumber: 'ED-2026-1001',
      customerName: 'Kasun Perera',
      customerEmail: 'kasun.perera@example.com',
      customerPhone: '0771234567',
      addressLine: '42/B Havelock Road',
      city: 'Colombo 05',
      district: 'Colombo',
      subtotal: 25980,
      shippingFee: 0,
      discountAmount: 0,
      codFee: 0,
      totalAmount: 25980,
      paymentMethod: 'KOKO',
      paymentStatus: 'PAID',
      bnplReference: 'KOKO-TXN-894120',
      status: 'SHIPPED',
      courierName: 'Prompt Xpress',
      trackingNumber: 'PX-SL-992841',
      items: {
        create: [
          {
            productId: createdProducts[0].id,
            productName: createdProducts[0].name,
            productImage: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=400&q=80',
            variantName: 'Midnight Black',
            sku: 'ANK-R50INC-BLK',
            quantity: 1,
            unitPrice: 7490,
            warrantyMonths: 12,
            serialNumber: 'SN-ANK-882104',
          },
          {
            productId: createdProducts[1].id,
            productName: createdProducts[1].name,
            productImage: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=400&q=80',
            variantName: 'Charcoal Black',
            sku: 'AMZ-BIP5U-CHR',
            quantity: 1,
            unitPrice: 18490,
            warrantyMonths: 12,
            serialNumber: 'SN-AMZ-551902',
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      orderNumber: 'ED-2026-1002',
      customerName: 'Tharindu Jayasinghe',
      customerEmail: 'tharindu.j@example.com',
      customerPhone: '0719876543',
      addressLine: '18 Peradeniya Road',
      city: 'Kandy',
      district: 'Kandy',
      subtotal: 36900,
      shippingFee: 0,
      discountAmount: 2500,
      codFee: 0,
      totalAmount: 34400,
      couponCode: 'DEALZ10',
      paymentMethod: 'MINTPAY',
      paymentStatus: 'PAID',
      bnplReference: 'MINT-TXN-441092',
      status: 'CONFIRMED',
      items: {
        create: [
          {
            productId: createdProducts[2].id,
            productName: createdProducts[2].name,
            productImage: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=400&q=80',
            variantName: 'Midnight Black',
            sku: 'JBL-FLIP6-BLK',
            quantity: 1,
            unitPrice: 36900,
            warrantyMonths: 12,
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      orderNumber: 'ED-2026-1003',
      customerName: 'Dilani Rathnayake',
      customerEmail: 'dilani.r@example.com',
      customerPhone: '0765544332',
      addressLine: '115 Galle Road',
      city: 'Mount Lavinia',
      district: 'Colombo',
      subtotal: 19900,
      shippingFee: 350,
      discountAmount: 0,
      codFee: 150,
      totalAmount: 20400,
      paymentMethod: 'COD',
      paymentStatus: 'PENDING',
      status: 'PENDING',
      items: {
        create: [
          {
            productId: createdProducts[3].id,
            productName: createdProducts[3].name,
            productImage: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=400&q=80',
            variantName: 'Matte Black',
            sku: 'BAS-BLADE-100W',
            quantity: 1,
            unitPrice: 19900,
            warrantyMonths: 6,
          },
        ],
      },
    },
  });

  // 9. Sample Warranty Claim
  await prisma.warrantyClaim.create({
    data: {
      claimNumber: 'WC-2026-019',
      orderNumber: 'ED-2026-1001',
      customerName: 'Kasun Perera',
      customerPhone: '0771234567',
      productName: 'Anker Soundcore R50i NC Wireless Earbuds',
      issueDescription: 'Left earbud battery drains slightly faster when ANC is set to max.',
      status: 'INSPECTING',
      adminNotes: 'Received unit at Mount Lavinia service desk; running 2-hour discharge diagnostic.',
    },
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
