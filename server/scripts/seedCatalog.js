const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');

dotenv.config();

const photo = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

const catalog = [
  {
    slug: 'electronics-audio',
    code: 'EL',
    products: [
      ['WaveBeat Portable Bluetooth Speaker', 'A compact wireless speaker with rich stereo sound, a built-in microphone, and up to 12 hours of playback.', 5499, 6999, photo('1608043152269-423dbba4e7e1')],
      ['PulseView AMOLED Smartwatch', 'A bright AMOLED smartwatch with activity tracking, message notifications, and a comfortable all-day strap.', 9999, 12499, photo('1546868871-7041f2a55e12')],
      ['VoltGo 20,000mAh Power Bank', 'A travel-ready power bank with fast USB-C charging, dual device outputs, and built-in safety protection.', 5299, 6499, photo('1527814050087-3793815479db')],
      ['KeyFlow Wireless Mechanical Keyboard', 'A compact wireless keyboard with tactile keys, adjustable backlighting, and USB-C charging.', 11999, 14500, photo('1546435770-a3e426bf472b')],
      ['AirTune Active Noise-Cancelling Earbuds', 'Comfort-fit earbuds with active noise cancellation, clear calls, and a pocket-sized charging case.', 7299, 8999, photo('1590658268037-6bf12165a8df')],
      ['NovaStep Fitness Smartwatch', 'A lightweight fitness watch with heart-rate monitoring, sleep insights, and multiple sport modes.', 8499, 9999, photo('1523275335684-37898b6baf30')],
      ['ClearCall USB-C Wired Earphones', 'Everyday in-ear headphones with a clear inline microphone, tangle-resistant cable, and USB-C connection.', 1799, 2299, photo('1583394838336-acd977736f90')],
      ['SwiftCharge 30W USB-C Adapter', 'A pocket-sized fast charger with USB-C Power Delivery and built-in safeguards for compatible devices.', 2499, 3199, photo('1505740420928-5e560c06d30e')],
    ],
  },
  {
    slug: 'fashion-apparel',
    code: 'FA',
    products: [
      ['Everyday Cotton Crew T-Shirt', 'A soft, breathable cotton crew-neck tee with a clean everyday fit and reinforced neckline.', 1599, 1999, photo('1521572163474-6864f9cf17ab')],
      ['CloudSoft Relaxed Fit Hoodie', 'A cozy brushed-fleece hoodie with a roomy fit, lined hood, and ribbed cuffs for cooler days.', 3799, 4599, photo('1551028719-00167b16eac5')],
      ['AeroFlex Everyday Sneakers', 'Lightweight everyday sneakers with cushioned insoles, breathable uppers, and a grippy outsole.', 4999, 6199, photo('1542291026-7eec264c27ff')],
      ['Classic Oxford Button-Down Shirt', 'A versatile cotton-blend Oxford shirt with a button-down collar for work or weekend wear.', 2899, 3499, photo('1576566588028-4147f3842f27')],
      ['CityMove Zip-Up Sweatshirt', 'A comfortable full-zip layer with soft fleece lining and handy pockets for daily wear.', 3299, 3999, photo('1551488831-00ddcb6c6bd3')],
      ['StrideLite Running Shoes', 'Supportive running shoes with a flexible sole, breathable mesh panels, and cushioned heel support.', 5799, 6999, photo('1551232864-3f0890e580d9')],
      ['Weekend Graphic Hoodie', 'A relaxed cotton-blend hoodie with a simple graphic, adjustable drawstring, and roomy front pocket.', 3999, 4799, photo('1581655353564-df123a1eb820')],
      ['Essential Long-Sleeve Tee', 'A lightweight long-sleeve cotton tee that layers easily and stays comfortable throughout the day.', 1899, 2399, photo('1539109136881-3be0616acf4b')],
    ],
  },
  {
    slug: 'home-living',
    code: 'HL',
    products: [
      ['WarmGlow Touch Bedside Lamp', 'A dimmable bedside lamp with touch controls, a warm ambient glow, and a compact modern base.', 3499, 4299, photo('1507473885765-e6ed057f782c')],
      ['Stoneware Breakfast Mug Set', 'A pair of durable ceramic mugs with a smooth glazed finish, ideal for coffee, tea, or cocoa.', 1999, 2499, photo('1578749556568-bc2c40e68b61')],
      ['CalmAir Essential Oil Diffuser', 'A quiet ultrasonic diffuser with soft ambient lighting, timer options, and automatic shut-off.', 3299, 3999, photo('1616486338812-3dadae4b4ace')],
      ['Nordic Desk Organizer', 'A tidy desktop organizer with sections for stationery, small accessories, and daily essentials.', 1699, 2199, photo('1524758631624-e2822e304c36')],
      ['Ceramic Pour-Over Coffee Set', 'A reusable ceramic pour-over dripper and matching mug set for a simple coffee ritual at home.', 2799, 3499, photo('1572119865084-43c285814d63')],
      ['SoftLight Reading Lamp', 'An adjustable reading lamp with a focused warm beam and a stable base for bedside or desk use.', 2999, 3799, photo('1513506003901-1e6a229e2d15')],
      ['AromaMist Compact Humidifier', 'A compact room humidifier with a quiet mist, simple one-button controls, and a soothing night light.', 3899, 4699, photo('1600210492486-724fe5c67fb0')],
      ['Minimal Ceramic Planter Pair', 'Two clean-lined ceramic planters that bring a simple decorative touch to shelves and windowsills.', 2299, 2899, photo('1494438639946-1ebd1d20bf85')],
    ],
  },
  {
    slug: 'accessories-bags',
    code: 'AB',
    products: [
      ['MetroGuard Laptop Backpack', 'A water-resistant commuter backpack with a padded laptop sleeve, organizer pockets, and adjustable straps.', 5499, 6699, photo('1553062407-98eeb64c6a62')],
      ['SlimFold RFID Card Wallet', 'A slim everyday wallet with multiple card slots, a cash compartment, and RFID-blocking lining.', 1999, 2599, photo('1627123424574-724758594e93')],
      ['Daylight Polarized Sunglasses', 'Lightweight sunglasses with polarized UV400 lenses and a protective case for everyday outings.', 2399, 2999, photo('1511499767150-a48a237f0083')],
      ['TrailMate Compact Daypack', 'A lightweight daypack with a roomy main compartment, front organizer pocket, and comfortable straps.', 3299, 4099, photo('1622560480654-d96214fdc887')],
      ['Heritage Bifold Card Holder', 'A compact bifold card holder with neatly stitched edges and practical slots for cards and folded notes.', 1699, 2199, photo('1581605405669-fcdf81165afa')],
      ['UrbanShade Everyday Sunglasses', 'Classic everyday sunglasses with UV protection, a durable frame, and a soft storage pouch.', 2199, 2799, photo('1572635196237-14b3f281503f')],
      ['CarryOn Travel Backpack', 'A versatile travel backpack with a padded device compartment, luggage strap, and easy-access pockets.', 5999, 7299, photo('1559563458-527698bf5295')],
      ['PocketLite Zip Wallet', 'A compact zip-around wallet that keeps cards, coins, and folded notes together while on the go.', 1899, 2399, photo('1602457472135-c982ce128150')],
    ],
  },
  {
    slug: 'fitness-lifestyle',
    code: 'FL',
    products: [
      ['FlexCore Resistance Band Set', 'A set of durable resistance bands with varied strengths and a carry pouch for home workouts or travel.', 1899, 2399, photo('1517836357463-d25dfeac3438')],
      ['GripFlow Non-Slip Yoga Mat', 'A cushioned exercise mat with a textured, non-slip surface and a strap for easy carrying.', 3299, 3999, photo('1544367567-0f2fcb009e0b')],
      ['HydroTrail Insulated Sports Bottle', 'A leak-resistant insulated bottle with a wide opening, easy-carry loop, and reusable stainless-steel body.', 2499, 3099, photo('1571019613454-1cb2f99b2d8b')],
      ['MoveWell Foam Roller', 'A firm textured foam roller for warm-ups, cool-downs, and post-workout mobility routines.', 2799, 3499, photo('1518611012118-696072aa579a')],
      ['ActiveDay Training Gloves', 'Breathable workout gloves with padded palms, adjustable wrist closures, and a secure grip.', 1699, 2199, photo('1517836357463-d25dfeac3438')],
      ['RunReady Waist Belt', 'A lightweight running belt with a secure zip pocket and an adjustable fit for carrying small essentials.', 1499, 1899, photo('1534438327276-14e5300c3a48')],
      ['FreshStart Shaker Bottle', 'A durable shaker bottle with a mixing insert, leak-resistant lid, and convenient carry loop.', 1299, 1699, photo('1579758629938-03607ccdbaba')],
      ['ActivePause Workout Headband', 'A soft, quick-drying headband that stays comfortable during running, training, and everyday activity.', 999, 1399, 'https://img.magnific.com/free-photo/woman-activewear-drinks-water-feels-thirsty-after-fitness-training-uses-headphones-listening-music-poses-cityscrapers-takes-break-workout-healthy-lifestyle_273609-54108.jpg?semt=ais_hybrid&w=740&q=80'],
    ],
  },
  {
    slug: 'health-beauty',
    code: 'HB',
    products: [
      ['PureGlow Hydrating Face Serum', 'A lightweight hydrating serum designed for a simple daily skincare routine. Suitable for morning or evening use.', 2199, 2799, photo('1608248543803-ba4f8c70ae0b')],
      ['CalmCloud Daily Moisturizer', 'A gentle daily moisturizer with a smooth, non-greasy feel for a comfortable skincare routine.', 1899, 2399, photo('1556229010-6c3f2c9ca5f8')],
      ['SunGuard SPF 50 Face Sunscreen', 'A broad-spectrum SPF 50 sunscreen with a lightweight finish for everyday sun protection.', 1999, 2599, photo('1601049541289-9b1b7bbbfe19')],
      ['FreshStart Gentle Facial Cleanser', 'A gentle daily facial cleanser that removes surface dirt and leaves skin feeling fresh and comfortable.', 1499, 1999, photo('1571781926291-c477ebfd024b')],
      ['SilkDrop Nourishing Hair Oil', 'A lightweight hair oil blend for smoothing dry ends and adding shine to your hair-care routine.', 1699, 2199, photo('1608571423902-eed4a5ad8108')],
      ['SoftTouch Aloe Body Lotion', 'A fast-absorbing body lotion with aloe for comfortable everyday hydration after a shower.', 1399, 1799, photo('1598440947619-2c35fc9aa908')],
      ['Botanical Hand & Body Wash', 'A refreshing daily wash with a gentle lather and a clean botanical scent for hands or body.', 1299, 1699, photo('1556228720-195a672e8a03')],
      ['GlowKit Everyday Skincare Set', 'A convenient skincare gift set with simple daily essentials for cleansing and moisturizing.', 3499, 4299, photo('1596462502278-27bfdc403348')],
    ],
  },
];

const seedCatalog = async () => {
  try {
    await connectDB();

    for (const categoryData of catalog) {
      let category = await Category.findOne({ slug: categoryData.slug, isActive: true });
      if (!category && categoryData.slug === 'health-beauty') {
        category = await Category.findOneAndUpdate(
          { slug: categoryData.slug },
          {
            $setOnInsert: {
              name: 'Health & Beauty',
              slug: categoryData.slug,
              description: 'Everyday skincare, personal care, and wellness essentials.',
              image: '/images/category-default.svg',
              isActive: true,
            },
          },
          { upsert: true, new: true, runValidators: true }
        );
      }

      if (!category) {
        throw new Error(`Active category "${categoryData.slug}" was not found`);
      }

      let activeCount = await Product.countDocuments({ category: category._id, isActive: true });
      for (let index = 0; index < categoryData.products.length; index += 1) {
        const [name, description, price, originalPrice, image] = categoryData.products[index];
        const sku = `SHOPORA-${categoryData.code}-${String(index + 1).padStart(3, '0')}`;
        const existingProduct = await Product.findOne({ sku });
        if (existingProduct) {
          if (String(existingProduct.category) !== String(category._id)) {
            throw new Error(`SKU "${sku}" is assigned to another category`);
          }
          if (existingProduct.images.length !== 1 || existingProduct.images[0] !== image) {
            existingProduct.images = [image];
            await existingProduct.save();
          }
          continue;
        }
        if (activeCount >= 8) continue;

        await Product.create({
          name,
          description,
          price,
          originalPrice,
          category: category._id,
          images: [image],
          sku,
          stock: 12 + (index % 17),
          featured: index < 2,
          isActive: true,
        });
        activeCount += 1;
      }

      if (activeCount < 8) {
        throw new Error(`Only ${activeCount} active products are available for "${category.name}"`);
      }
      console.log(`${category.name}: ${activeCount} active products`);
    }

    console.log('Catalog seeding completed.');
  } catch (error) {
    console.error('Catalog seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedCatalog();
