const mongoose = require('mongoose');
const Product = require('./models/Product');
require('dotenv').config();

const products = [
  // STATIONERY
  {
    title: "Balloon",
    category: "Stationery",
    price: 10,
    originalPrice: 15,
    description: "Colorful latex balloon used for party decoration and celebrations.",
    images: [{ url: "https://images.unsplash.com/photo-1520975922284-7f2c4c0f1f1a" }],
    stock: 100,
    brand: "PartyProps",
    rating: 4.5,
    numReviews: 120
  },
  {
    title: "Pen",
    category: "Stationery",
    price: 10,
    originalPrice: 15,
    description: "Smooth writing ball pen suitable for school and office use.",
    images: [{ url: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd" }],
    stock: 500,
    brand: "Luxor",
    rating: 4.2,
    numReviews: 85
  },
  {
    title: "Pencil",
    category: "Stationery",
    price: 5,
    originalPrice: 8,
    description: "HB graphite pencil used for writing and drawing.",
    images: [{ url: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338" }],
    stock: 1000,
    brand: "Apsara",
    rating: 4.8,
    numReviews: 230
  },
  {
    title: "Eraser (Rubber)",
    category: "Stationery",
    price: 5,
    originalPrice: 7,
    description: "Soft eraser for removing pencil marks cleanly.",
    images: [{ url: "https://images.unsplash.com/photo-1588072432836-e10032774350" }],
    stock: 400,
    brand: "Doms",
    rating: 4.3,
    numReviews: 50
  },
  {
    title: "Sharpener",
    category: "Stationery",
    price: 5,
    originalPrice: 10,
    description: "Metal/plastic sharpener for sharpening pencils.",
    images: [{ url: "https://images.unsplash.com/photo-1606761568499-6d2451b23c66" }],
    stock: 300,
    brand: "Nataraj",
    rating: 4.1,
    numReviews: 45
  },
  {
    title: "Scale",
    category: "Stationery",
    price: 10,
    originalPrice: 20,
    description: "30cm ruler used for drawing straight lines.",
    images: [{ url: "https://images.unsplash.com/photo-1584697964154-47a1a5d7c1d6" }],
    stock: 150,
    brand: "Camel",
    rating: 4.4,
    numReviews: 78
  },
  {
    title: "Notebook",
    category: "Stationery",
    price: 40,
    originalPrice: 60,
    description: "Ruled notebook for writing notes and assignments.",
    images: [{ url: "https://images.unsplash.com/photo-1519682337058-a94d519337bc" }],
    stock: 200,
    brand: "Classmate",
    rating: 4.7,
    numReviews: 340
  },
  {
    title: "Sketch Book",
    category: "Stationery",
    price: 80,
    originalPrice: 120,
    description: "Thick paper sketch book for drawing and art work.",
    images: [{ url: "https://images.unsplash.com/photo-1544816155-12df9643f363" }],
    stock: 80,
    brand: "Navneet",
    rating: 4.6,
    numReviews: 92
  },

  // JEWELLERY
  {
    title: "Earrings",
    category: "Jewelry",
    price: 100,
    originalPrice: 250,
    description: "Stylish fashion earrings for women.",
    images: [{ url: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338" }],
    stock: 50,
    brand: "Fancy Gems",
    rating: 4.5,
    numReviews: 1200
  },
  {
    title: "Chain",
    category: "Jewelry",
    price: 150,
    originalPrice: 400,
    description: "Elegant neck chain suitable for daily wear.",
    images: [{ url: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed" }],
    stock: 30,
    brand: "Fancy Gems",
    rating: 4.3,
    numReviews: 850
  },

  // ELECTRONICS
  {
    title: "Watch",
    category: "Electronics",
    price: 150,
    originalPrice: 500,
    description: "Stylish digital wrist watch.",
    images: [{ url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30" }],
    stock: 25,
    brand: "Fastrack",
    rating: 4.4,
    numReviews: 3450
  },
  {
    title: "Power Bank",
    category: "Electronics",
    price: 500,
    originalPrice: 1200,
    description: "Portable power bank for charging mobile devices.",
    images: [{ url: "https://images.unsplash.com/photo-1583863788434-e58c5e0f6f0a" }],
    stock: 40,
    brand: "Mi",
    rating: 4.2,
    numReviews: 12000
  },
  {
    title: "Bulb",
    category: "Electronics",
    price: 80,
    originalPrice: 150,
    description: "Energy saving LED bulb for home lighting.",
    images: [{ url: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c" }],
    stock: 200,
    brand: "Philips",
    rating: 4.5,
    numReviews: 1560
  },
  {
    title: "Wire Cable",
    category: "Electronics",
    price: 50,
    originalPrice: 100,
    description: "Durable electrical wire cable.",
    images: [{ url: "https://images.unsplash.com/photo-1616401784845-180882ba9ba8" }],
    stock: 500,
    brand: "Havells",
    rating: 4.0,
    numReviews: 450
  },

  // TOYS
  {
    title: "Toy Car",
    category: "Toys",
    price: 100,
    originalPrice: 200,
    description: "Mini toy car for kids play.",
    images: [{ url: "https://images.unsplash.com/photo-1605893477799-b99e3b8b93b4" }],
    stock: 60,
    brand: "Hotwheels",
    rating: 4.8,
    numReviews: 780
  },
  {
    title: "Toy Lorry",
    category: "Toys",
    price: 150,
    originalPrice: 300,
    description: "Mini truck toy for children.",
    images: [{ url: "https://images.unsplash.com/photo-1620207418302-439b387441b0" }],
    stock: 30,
    brand: "Leo",
    rating: 4.3,
    numReviews: 210
  },
  {
    title: "Helicopter Toy",
    category: "Toys",
    price: 200,
    originalPrice: 600,
    description: "Battery operated flying helicopter toy.",
    images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }],
    stock: 15,
    brand: "RemoteFun",
    rating: 4.1,
    numReviews: 540
  },
  {
    title: "Chess",
    category: "Toys",
    price: 120,
    originalPrice: 200,
    description: "Classic chess board game.",
    images: [{ url: "https://images.unsplash.com/photo-1604948501466-4e9c1f1b3b5b" }],
    stock: 25,
    brand: "Funskool",
    rating: 4.9,
    numReviews: 320
  },
  {
    title: "Ludo",
    category: "Toys",
    price: 80,
    originalPrice: 150,
    description: "Family board game Ludo.",
    images: [{ url: "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09" }],
    stock: 50,
    brand: "Funskool",
    rating: 4.6,
    numReviews: 430
  },

  // SPORTS
  {
    title: "Cricket Ball",
    category: "Sports",
    price: 200,
    originalPrice: 350,
    description: "Standard leather cricket ball.",
    images: [{ url: "https://images.unsplash.com/photo-1531415074968-036ba1b575da" }],
    stock: 45,
    brand: "SS",
    rating: 4.5,
    numReviews: 890
  },

  // SUNGLASSES
  {
    title: "Sunglasses",
    category: "Accessories",
    price: 150,
    originalPrice: 400,
    description: "Stylish UV protection sunglasses.",
    images: [{ url: "https://images.unsplash.com/photo-1511499767150-a48a237f0083" }],
    stock: 20,
    brand: "RayBan Style",
    rating: 4.3,
    numReviews: 1200
  },

  // FOOTWEAR / BELT
  {
    title: "Belt",
    category: "Accessories",
    price: 120,
    originalPrice: 300,
    description: "Leather belt for formal wear.",
    images: [{ url: "https://images.unsplash.com/photo-1624222247344-550fbadfd940" }],
    stock: 35,
    brand: "LeatherCraft",
    rating: 4.2,
    numReviews: 530
  },

  // BEAUTY / MAKEUP
  {
    title: "Makeup Kit",
    category: "Beauty",
    price: 300,
    originalPrice: 900,
    description: "Complete makeup set for women.",
    images: [{ url: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9" }],
    stock: 15,
    brand: "Lakme",
    rating: 4.4,
    numReviews: 2100
  },

  // DAILY PRODUCTS
  {
    title: "Toothpaste",
    category: "Daily Use",
    price: 50,
    originalPrice: 70,
    description: "Daily use toothpaste for oral care.",
    images: [{ url: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5" }],
    stock: 300,
    brand: "Colgate",
    rating: 4.5,
    numReviews: 14500
  },
  {
    title: "Soap",
    category: "Daily Use",
    price: 30,
    originalPrice: 45,
    description: "Bath soap for daily hygiene.",
    images: [{ url: "https://images.unsplash.com/photo-1600180758890-6b94519a8ba6" }],
    stock: 500,
    brand: "Dettol",
    rating: 4.4,
    numReviews: 8700
  },
  {
    title: "Brush",
    category: "Daily Use",
    price: 20,
    originalPrice: 40,
    description: "Toothbrush for oral hygiene.",
    images: [{ url: "https://images.unsplash.com/photo-1559599101-f09722fb4948" }],
    stock: 400,
    brand: "Oral-B",
    rating: 4.3,
    numReviews: 3200
  },

  // PLASTICS
  {
    title: "Bucket",
    category: "Plastic Items",
    price: 150,
    originalPrice: 250,
    description: "Plastic bucket for home use.",
    images: [{ url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a" }],
    stock: 120,
    brand: "Nayasa",
    rating: 4.1,
    numReviews: 140
  },
  {
    title: "Mug",
    category: "Plastic Items",
    price: 40,
    originalPrice: 70,
    description: "Plastic water mug.",
    images: [{ url: "https://images.unsplash.com/photo-1578894381163-e72c17f1a7a4" }],
    stock: 200,
    brand: "Nayasa",
    rating: 4.0,
    numReviews: 85
  },

  // SILVER ITEMS
  {
    title: "Silver Plate",
    category: "Silver",
    price: 1000,
    originalPrice: 2500,
    description: "Traditional silver plate for pooja.",
    images: [{ url: "https://images.unsplash.com/photo-1590080874431-7e04f02fa621" }],
    stock: 10,
    brand: "Ethnic Silver",
    rating: 4.9,
    numReviews: 15
  },

  // SHOES
  {
    title: "Nike Sports Shoe",
    category: "Shoes",
    price: 1200,
    originalPrice: 4000,
    description: "Comfortable sports shoe.",
    images: [{ url: "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb" }],
    stock: 25,
    brand: "Nike",
    rating: 4.7,
    numReviews: 5400
  },
  {
    title: "Leather Shoe",
    category: "Shoes",
    price: 600,
    originalPrice: 2000,
    description: "Formal leather shoes.",
    images: [{ url: "https://images.unsplash.com/photo-1528701800489-20be3c1ea5d6" }],
    stock: 15,
    brand: "Bata",
    rating: 4.5,
    numReviews: 2310
  },

  // BAGS
  {
    title: "School Bag",
    category: "Bags",
    price: 300,
    originalPrice: 800,
    description: "Durable school backpack.",
    images: [{ url: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62" }],
    stock: 45,
    brand: "Skybags",
    rating: 4.6,
    numReviews: 1250
  },

  // CLOTHS
  {
    title: "Hand Kerchief",
    category: "Clothing",
    price: 20,
    originalPrice: 50,
    description: "Soft cotton hand kerchief.",
    images: [{ url: "https://images.unsplash.com/photo-1612444533730-ee65decbbd1c" }],
    stock: 1000,
    brand: "K-Mart",
    rating: 4.2,
    numReviews: 450
  }
];

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/arshad_ecommerce');
        console.log('Connected to Database...');

        await Product.deleteMany();
        console.log('Existing products cleared!');

        // Manually generate slugs since insertMany bypasses save middleware
        const productsWithSlugs = products.map(p => ({
            ...p,
            slug: p.title
                .toLowerCase()
                .replace(/[^a-z0-9 -]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-')
                .trim('-') + '-' + Date.now() + Math.random().toString(36).substring(7)
        }));

        await Product.insertMany(productsWithSlugs);
        console.log(`${products.length} Products added successfully!`);

    } catch (error) {
        console.error('Error seeding data:', error.message);
    } finally {
        mongoose.disconnect();
        console.log('Disconnected from Database.');
    }
};

seedData();
