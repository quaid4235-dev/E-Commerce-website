const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');
const User = require('../models/User');

dotenv.config();

const categoriesData = [
  {
    name: 'Electronics & Audio',
    slug: 'electronics-audio',
    description: 'Wireless earbuds, smartwatches, chargers, and everyday tech essentials.',
    image: 'https://images.unsplash.com/photo-1553774661-0651f14b2da4?auto=format&fit=crop&w=800&q=70',
    isActive: true,
  },
  {
    name: 'Fashion & Apparel',
    slug: 'fashion-apparel',
    description: 'Modern casual wear, hoodies, jackets, and curated wardrobe staples.',
    image: 'https://images.unsplash.com/photo-1679212622264-646085f5653f?auto=format&fit=crop&w=800&q=70',
    isActive: true,
  },
  {
    name: 'Home & Living',
    slug: 'home-living',
    description: 'Minimalist desk lamps, ceramic sets, organizers, and home comforts.',
    image: 'https://images.unsplash.com/photo-1585803114088-cd027272106a?auto=format&fit=crop&w=800&q=70',
    isActive: true,
  },
  {
    name: 'Accessories & Bags',
    slug: 'accessories-bags',
    description: 'Leather wallets, laptop backpacks, sunglasses, and daily carry gear.',
    image: 'https://images.unsplash.com/photo-1602457472135-c982ce128150?auto=format&fit=crop&w=800&q=70',
    isActive: true,
  },
  {
    name: 'Fitness & Lifestyle',
    slug: 'fitness-lifestyle',
    description: 'Insulated bottles, yoga mats, resistance kits, and active gear.',
    image: 'https://images.unsplash.com/photo-1493690283958-32df2c86326e?auto=format&fit=crop&w=800&q=70',
    isActive: true,
  },
];

const buildProductsData = (categoryMap) => [
  {
    name: 'SoundPulse Pro ANC Wireless Earbuds',
    slug: 'soundpulse-pro-anc-earbuds-ca-el-001',
    description:
      'Active Noise Cancelling wireless earbuds with 36-hour charging case, Bluetooth 5.3, dual-mic ENC for clear calls, and IPX5 sweat resistance. Ideal for commuting, calls, and deep focus.',
    price: 6499,
    originalPrice: 8500,
    category: categoryMap['electronics-audio'],
    images: ['/images/prod-earbuds.svg', '/images/prod-earbuds-alt.svg'],
    sku: 'CA-EL-001',
    stock: 28,
    featured: true,
    isActive: true,
  },
  {
    name: 'ChronoFit AMOLED Smartwatch',
    slug: 'chronofit-amoled-smartwatch-ca-el-002',
    description:
      '1.43-inch AMOLED display smartwatch featuring heart-rate tracking, SpO2 monitor, 100+ workout modes, Bluetooth calling, and up to 10 days of battery life on a single charge.',
    price: 11999,
    originalPrice: 14500,
    category: categoryMap['electronics-audio'],
    images: ['/images/prod-smartwatch.svg', '/images/prod-smartwatch-alt.svg'],
    sku: 'CA-EL-002',
    stock: 16,
    featured: true,
    isActive: true,
  },
  {
    name: 'VoltCharge 65W GaN Fast Charger',
    slug: 'voltcharge-65w-gan-charger-ca-el-003',
    description:
      'Compact 3-port GaN wall adapter with two USB-C PD ports and one USB-A port. Safely fast-charges laptops, tablets, and smartphones simultaneously with surge protection.',
    price: 3899,
    originalPrice: 4600,
    category: categoryMap['electronics-audio'],
    images: ['/images/prod-charger.svg'],
    sku: 'CA-EL-003',
    stock: 40,
    featured: false,
    isActive: true,
  },
  {
    name: 'KeyCraft Mechanical Wireless Keyboard',
    slug: 'keycraft-mechanical-keyboard-ca-el-004',
    description:
      '75% compact hot-swappable mechanical keyboard with tactile switches, white LED backlighting, tri-mode connectivity (2.4GHz, Bluetooth, USB-C), and PBT keycaps.',
    price: 13500,
    originalPrice: 15999,
    category: categoryMap['electronics-audio'],
    images: ['/images/prod-keyboard.svg'],
    sku: 'CA-EL-004',
    stock: 12,
    featured: true,
    isActive: true,
  },
  {
    name: 'UrbanWeave Heavyweight Cotton Hoodie',
    slug: 'urbanweave-heavyweight-hoodie-ca-fa-001',
    description:
      '400 GSM brushed French terry cotton hoodie in deep slate blue. Designed with a relaxed fit, double-lined hood, ribbed cuffs, and pre-shrunk fabric for year-round comfort.',
    price: 3499,
    originalPrice: 4200,
    category: categoryMap['fashion-apparel'],
    images: ['/images/prod-hoodie.svg', '/images/prod-hoodie-alt.svg'],
    sku: 'CA-FA-001',
    stock: 35,
    featured: true,
    isActive: true,
  },
  {
    name: 'AeroStride Breathable Running Sneakers',
    slug: 'aerostride-running-sneakers-ca-fa-002',
    description:
      'Lightweight engineered knit sneakers featuring responsive EVA foam cushioning, anti-slip rubber outsole, and ergonomic heel support for all-day walking or running.',
    price: 5999,
    originalPrice: 7200,
    category: categoryMap['fashion-apparel'],
    images: ['/images/prod-sneakers.svg'],
    sku: 'CA-FA-002',
    stock: 22,
    featured: true,
    isActive: true,
  },
  {
    name: 'Classic Oxford Slim-Fit Shirt',
    slug: 'classic-oxford-slim-shirt-ca-fa-003',
    description:
      'Crisp 100% combed cotton Oxford button-down shirt tailored for a sharp smart-casual silhouette. Breathable weave suitable for office hours and evening outings.',
    price: 2799,
    originalPrice: null,
    category: categoryMap['fashion-apparel'],
    images: ['/images/prod-shirt.svg'],
    sku: 'CA-FA-003',
    stock: 45,
    featured: false,
    isActive: true,
  },
  {
    name: 'NordicGlow Minimalist LED Desk Lamp',
    slug: 'nordicglow-led-desk-lamp-ca-hl-001',
    description:
      'Eye-care architectural desk lamp with stepless dimming, 3 color temperature modes (warm, neutral, daylight), aluminum alloy arm, and integrated touch controls.',
    price: 4299,
    originalPrice: 5200,
    category: categoryMap['home-living'],
    images: ['/images/prod-lamp.svg'],
    sku: 'CA-HL-001',
    stock: 19,
    featured: true,
    isActive: true,
  },
  {
    name: 'Artisan Matte Ceramic Mug & Coaster Set',
    slug: 'artisan-ceramic-mug-set-ca-hl-002',
    description:
      'Set of two handcrafted 350ml stoneware coffee mugs paired with matching cork-backed ceramic coasters. Microwave and dishwasher safe with a satin matte glaze.',
    price: 1850,
    originalPrice: 2300,
    category: categoryMap['home-living'],
    images: ['/images/prod-mug.svg'],
    sku: 'CA-HL-002',
    stock: 50,
    featured: false,
    isActive: true,
  },
  {
    name: 'PureMist Ultrasonic Aroma Diffuser',
    slug: 'puremist-aroma-diffuser-ca-hl-003',
    description:
      '300ml whisper-quiet ultrasonic humidifier and essential oil diffuser with warm ambient night light, timer settings, and automatic waterless shut-off.',
    price: 3199,
    originalPrice: null,
    category: categoryMap['home-living'],
    images: ['/images/prod-diffuser.svg'],
    sku: 'CA-HL-003',
    stock: 4,
    featured: false,
    isActive: true,
  },
  {
    name: 'NomadShield 15.6" Laptop Backpack',
    slug: 'nomadshield-laptop-backpack-ca-ac-001',
    description:
      'Water-repellent commuter backpack with padded 15.6-inch laptop compartment, hidden anti-theft pocket, luggage pass-through strap, and ergonomic breathable back panel.',
    price: 4999,
    originalPrice: 6200,
    category: categoryMap['accessories-bags'],
    images: ['/images/prod-backpack.svg', '/images/prod-backpack-alt.svg'],
    sku: 'CA-AC-001',
    stock: 24,
    featured: true,
    isActive: true,
  },
  {
    name: 'Heritage Full-Grain Leather Bifold Wallet',
    slug: 'heritage-leather-wallet-ca-ac-002',
    description:
      'Hand-stitched full-grain leather wallet with RFID-blocking lining, 6 card slots, 2 currency compartments, and a slim profile built to age gracefully.',
    price: 2299,
    originalPrice: 2800,
    category: categoryMap['accessories-bags'],
    images: ['/images/prod-wallet.svg'],
    sku: 'CA-AC-002',
    stock: 32,
    featured: false,
    isActive: true,
  },
  {
    name: 'Solaris Polarized UV400 Sunglasses',
    slug: 'solaris-polarized-sunglasses-ca-ac-003',
    description:
      'Lightweight acetate frame sunglasses equipped with scratch-resistant polarized UV400 lenses that eliminate harsh road and sunlight glare. Includes hard protective case.',
    price: 2599,
    originalPrice: null,
    category: categoryMap['accessories-bags'],
    images: ['/images/prod-sunglasses.svg'],
    sku: 'CA-AC-003',
    stock: 3,
    featured: false,
    isActive: true,
  },
  {
    name: 'HydroPeak 1L Insulated Stainless Flask',
    slug: 'hydropeak-insulated-flask-ca-fl-001',
    description:
      'Double-wall vacuum-insulated 304 stainless steel water bottle that keeps drinks cold for 24 hours or hot for 12 hours. BPA-free leakproof chug cap with carry loop.',
    price: 2450,
    originalPrice: 2950,
    category: categoryMap['fitness-lifestyle'],
    images: ['/images/prod-bottle.svg'],
    sku: 'CA-FL-001',
    stock: 42,
    featured: true,
    isActive: true,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Seeding categories...');
    const categoryMap = {};
    for (const catData of categoriesData) {
      const cat = await Category.findOneAndUpdate(
        { slug: catData.slug },
        { $set: catData },
        { upsert: true, new: true, runValidators: true }
      );
      categoryMap[cat.slug] = cat._id;
    }

    console.log('Seeding products...');
    const productsData = buildProductsData(categoryMap);
    for (const prodData of productsData) {
      await Product.findOneAndUpdate(
        { sku: prodData.sku },
        { $set: prodData },
        { upsert: true, new: true, runValidators: true }
      );
    }

    // Create a development-only demo customer account if not present (role is strictly 'user')
    const demoCustomerEmail = 'customer@codealpha.local';
    const existingDemoCustomer = await User.findOne({ email: demoCustomerEmail });
    if (!existingDemoCustomer) {
      await User.create({
        name: 'Ayesha Khan (Demo Customer)',
        email: demoCustomerEmail,
        password: 'Customer123!',
        phone: '03001234567',
        role: 'user',
        address: {
          fullName: 'Ayesha Khan',
          phone: '03001234567',
          address: 'House 24, Street 7, Gulberg III',
          city: 'Lahore',
          province: 'Punjab',
          postalCode: '54660',
        },
      });
      console.log('Created dev demo customer account: customer@codealpha.local / Customer123!');
    }

    console.log(
      `Seed completed successfully: ${categoriesData.length} categories and ${productsData.length} products ready.`
    );
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
