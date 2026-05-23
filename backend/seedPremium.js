const mongoose = require('mongoose');
const Product = require('./models/Product');
require('dotenv').config();

const upgradedProducts = [
  {
    title: "ROYALMIND Premium Wooden Chess Board Set | Handcrafted Folding Board with Storage | Classic Strategy Game for Kids & Adults",
    category: "Toys",
    price: 1499,
    originalPrice: 2999,
    description: "Rediscover the timeless charm of chess with this premium handcrafted wooden set. Made from high-quality wood with a smooth polished finish, this board delivers both durability and elegance. The foldable design opens into a spacious playing surface and closes securely to store all pieces inside, preventing loss and keeping everything organized. Ideal for beginners and advanced players alike, this set enhances concentration, strategic thinking, and memory skills. Whether you're enjoying a quiet evening at home, teaching kids, or gifting someone special, this chess board offers a perfect balance of style, function, and tradition.",
    images: [{ url: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b" }],
    stock: 45,
    brand: "ROYALMIND",
    rating: 4.8,
    numReviews: 450
  },
  {
    title: "GRANDMASTER Elite Magnetic Chess Board | Portable Foldable Chess Set for Travel | Strong Grip Pieces for Stable Play",
    category: "Toys",
    price: 899,
    originalPrice: 1599,
    description: "Designed for players who love chess on the go, this magnetic chess board ensures a seamless experience anywhere. Each piece is equipped with strong magnets that keep them firmly in place, even during travel or movement. The foldable structure makes it compact enough to fit in backpacks, making it ideal for trips, school, or office breaks. Crafted with attention to detail, the board provides a smooth playing surface while maintaining durability. Perfect for both kids and adults, it allows uninterrupted gameplay whether you’re at home, in a car, or outdoors.",
    images: [{ url: "https://images.unsplash.com/photo-1544816155-12df9643f363" }],
    stock: 120,
    brand: "GRANDMASTER",
    rating: 4.7,
    numReviews: 320
  },
  {
    title: "KINGSGUARD Luxury Marble Chess Board | Elegant Stone Finish Chess Set | Premium Gift for Chess Lovers",
    category: "Toys",
    price: 3499,
    originalPrice: 5999,
    description: "Add a touch of luxury to your chess experience with this stunning marble chess board. Designed with a sophisticated stone finish, it serves as both a functional game set and a decorative masterpiece for your home or office. The solid construction ensures long-lasting performance, while the unique texture provides a premium feel during gameplay. Ideal as a gift for chess enthusiasts, collectors, or professionals, this board combines elegance with intellectual challenge, making every match feel special and refined.",
    images: [{ url: "https://images.unsplash.com/photo-1586165368502-1badb97a446b" }],
    stock: 15,
    brand: "KINGSGUARD",
    rating: 4.9,
    numReviews: 85
  },
  {
    title: "SMARTPLAY Wooden Chess Set for Beginners | Easy-Learn Chess Board with Smooth Finish | Educational Game for Kids",
    category: "Toys",
    price: 599,
    originalPrice: 999,
    description: "Perfectly tailored for beginners, this wooden chess set is an excellent way to introduce children and new players to the world of strategy games. The clearly designed board and easy-to-handle pieces make learning intuitive and enjoyable. Built with durable wood and a smooth finish, it ensures long-term usability even with regular play. This chess set not only provides entertainment but also helps develop critical thinking, patience, and problem-solving skills, making it a valuable addition to any home or classroom.",
    images: [{ url: "https://images.unsplash.com/photo-1528819622765-d6bcf132f793" }],
    stock: 200,
    brand: "SMARTPLAY",
    rating: 4.6,
    numReviews: 150
  },
  {
    title: "CHESSPRO Tournament Standard Chess Board | Professional Size Board for Competitive Play | Durable Matte Finish",
    category: "Toys",
    price: 1299,
    originalPrice: 1999,
    description: "Engineered for serious players, this tournament-standard chess board delivers a professional-grade experience. The precisely measured squares comply with official standards, making it suitable for competitions and practice sessions. Its matte surface minimizes glare, ensuring clear visibility under different lighting conditions. Built from high-quality materials, this board is designed for durability and long-term use. Whether you're preparing for tournaments or refining your strategies, this board provides the perfect platform for high-level gameplay.",
    images: [{ url: "https://images.unsplash.com/photo-1629910410711-643936934661" }],
    stock: 50,
    brand: "CHESSPRO",
    rating: 4.8,
    numReviews: 210
  },
  {
    title: "TRAVELMATE Pocket Chess Board Set | Mini Folding Chess Game | Compact & Lightweight for Outdoor Use",
    category: "Toys",
    price: 349,
    originalPrice: 599,
    description: "Enjoy the game of kings anytime, anywhere with this ultra-compact pocket chess set. Designed for convenience, this mini board folds neatly into a portable size that fits easily into your pocket or bag. Despite its small size, it offers a clear and enjoyable playing experience. Ideal for travel, picnics, or casual play during breaks, this chess set ensures that your love for the game never has to pause. Its lightweight construction and durable build make it a reliable companion for chess enthusiasts on the move.",
    images: [{ url: "https://images.unsplash.com/photo-1604948501466-4e9c1f1b3b5b" }],
    stock: 150,
    brand: "TRAVELMATE",
    rating: 4.4,
    numReviews: 95
  },
  {
    title: "WOODCRAFT Heritage Chess Board | Handmade Wooden Chess Set with Storage Drawer | Classic Vintage Design",
    category: "Toys",
    price: 2199,
    originalPrice: 3999,
    description: "Bring home a piece of tradition with this beautifully handcrafted wooden chess set. Featuring a vintage-inspired design, this board showcases fine craftsmanship and attention to detail. The integrated storage drawer provides a convenient space to organize and protect your chess pieces. Built from durable materials, it is designed to last for years while maintaining its elegant appearance. Perfect for collectors, families, and enthusiasts, this chess set offers both aesthetic appeal and a rich playing experience.",
    images: [{ url: "https://images.unsplash.com/photo-1544816155-12df9643f363" }],
    stock: 25,
    brand: "WOODCRAFT",
    rating: 4.9,
    numReviews: 120
  },
  {
    title: "MAGNEX Pro Magnetic Chess Set | Strong Magnetic Board with Foldable Design | Ideal for Kids & Adults",
    category: "Toys",
    price: 1099,
    originalPrice: 1899,
    description: "Experience uninterrupted gameplay with this advanced magnetic chess set. Each piece is designed with strong magnetic support to ensure stability during play, even on uneven surfaces. The foldable board doubles as a storage case, making it easy to carry and organize. Suitable for players of all ages, this set is perfect for both learning and competitive matches. Its durable construction ensures long-lasting performance, making it a reliable choice for everyday use.",
    images: [{ url: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81" }],
    stock: 80,
    brand: "MAGNEX",
    rating: 4.7,
    numReviews: 180
  },
  {
    title: "LUXEPLAY Glass Chess Board Set | Transparent Designer Chess Set | Modern Home Decor Game",
    category: "Toys",
    price: 2499,
    originalPrice: 4500,
    description: "Elevate your interior décor with this elegant glass chess board set. Crafted with a sleek transparent design, it adds a contemporary touch to any room while offering a smooth playing surface. The high-quality glass construction ensures durability while maintaining its stylish appearance. Ideal for modern homes and offices, this chess set is perfect for casual games as well as display purposes. It makes a unique and thoughtful gift for chess lovers who appreciate design and functionality.",
    images: [{ url: "https://images.unsplash.com/photo-1523333024218-84346884039d" }],
    stock: 20,
    brand: "LUXEPLAY",
    rating: 4.6,
    numReviews: 65
  },
  {
    title: "EDUMIND Learning Chess Board for Kids | Beginner Friendly Chess Set | Boosts Brain & Strategy Skills",
    category: "Toys",
    price: 499,
    originalPrice: 799,
    description: "Help children develop essential cognitive skills with this specially designed learning chess set. The user-friendly design makes it easy for kids to understand and enjoy the game, while the durable construction ensures safe and long-lasting use. This chess board promotes logical thinking, concentration, and strategic planning, making it an excellent educational tool. Perfect for both home and school environments, it combines fun and learning in one engaging package.",
    images: [{ url: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca" }],
    stock: 300,
    brand: "EDUMIND",
    rating: 4.8,
    numReviews: 540
  },
  {
    title: "ROYALCLASSIC Folding Wooden Chess Set | Compact Storage Board | Premium Finish Strategy Game",
    category: "Toys",
    price: 1350,
    originalPrice: 2200,
    description: "This folding wooden chess set combines classic design with modern convenience. The smooth polished surface enhances the playing experience, while the foldable structure allows easy storage of pieces inside the board. Built with durability in mind, it is suitable for regular use at home or during travel. Its elegant appearance makes it an excellent choice for gifting, while its practical design ensures hassle-free gameplay for players of all skill levels.",
    images: [{ url: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b" }],
    stock: 90,
    brand: "ROYALCLASSIC",
    rating: 4.7,
    numReviews: 230
  },
  {
    title: "URBANPLAY Modern Chess Board Set | Stylish Minimal Design | Durable Chess Game for Home & Office",
    category: "Toys",
    price: 1799,
    originalPrice: 2999,
    description: "Designed for contemporary spaces, this modern chess board set features a sleek and minimalistic design that complements any environment. The durable materials ensure long-lasting use, while the smooth finish provides a comfortable playing experience. Ideal for both casual and serious players, this set is perfect for home, office, or lounge areas. It blends functionality with style, making it a standout addition to your collection.",
    images: [{ url: "https://images.unsplash.com/photo-1580541832626-2a7131ee809f" }],
    stock: 40,
    brand: "URBANPLAY",
    rating: 4.5,
    numReviews: 110
  },
  {
    title: "STRATEGIX Advanced Chess Board | Professional Training Chess Set | Ideal for Skill Development",
    category: "Toys",
    price: 1999,
    originalPrice: 3500,
    description: "Take your chess skills to the next level with this advanced training chess board. Designed for players who want to improve their strategies, it offers a high-quality playing surface and durable construction. The board supports extended gameplay sessions and is ideal for practice, analysis, and learning new techniques. Whether you're a student, enthusiast, or aspiring professional, this chess set is a valuable tool for continuous improvement.",
    images: [{ url: "https://images.unsplash.com/photo-1580541832626-2a7131ee809f" }],
    stock: 30,
    brand: "STRATEGIX",
    rating: 4.8,
    numReviews: 145
  },
  {
    title: "KIDZFUN Colorful Chess Board Set | Vibrant Learning Chess Game for Children | Safe & Durable Build",
    category: "Toys",
    price: 399,
    originalPrice: 699,
    description: "Make learning chess exciting for kids with this colorful and engaging chess board set. The vibrant design captures attention and encourages children to explore the game with enthusiasm. Built with safety and durability in mind, it is perfect for regular use by young players. This chess set helps improve focus, creativity, and logical thinking while providing hours of entertainment.",
    images: [{ url: "https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91" }],
    stock: 250,
    brand: "KIDZFUN",
    rating: 4.7,
    numReviews: 320
  },
  {
    title: "CLASSICWOOD Deluxe Chess Board | Premium Polished Wooden Chess Set | Elegant Game for Family Nights",
    category: "Toys",
    price: 2599,
    originalPrice: 4500,
    description: "Enjoy memorable family moments with this deluxe wooden chess board set. Featuring a polished finish and sturdy construction, it provides a premium playing experience for all ages. The classic design ensures timeless appeal, making it suitable for both gameplay and display. Whether you're playing casually or competitively, this chess set adds sophistication and fun to your gatherings.",
    images: [{ url: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b" }],
    stock: 35,
    brand: "CLASSICWOOD",
    rating: 4.9,
    numReviews: 180
  },
  {
    title: "POCKETPRO Mini Magnetic Chess Set | Ultra Compact Travel Chess Board | Strong Grip & Easy Carry",
    category: "Toys",
    price: 299,
    originalPrice: 499,
    description: "Designed for ultimate portability, this mini magnetic chess set is perfect for quick games on the go. The strong magnetic pieces ensure stability, while the compact design allows easy storage and transport. Ideal for travel, school, or office use, it offers a convenient way to enjoy chess anytime, anywhere.",
    images: [{ url: "https://images.unsplash.com/photo-1611195974226-a6a9be9dd763" }],
    stock: 500,
    brand: "POCKETPRO",
    rating: 4.3,
    numReviews: 410
  },
  {
    title: "HERITAGE KING Artisan Chess Board | Handcrafted Luxury Wooden Set | Collector’s Edition Chess Game",
    category: "Toys",
    price: 4999,
    originalPrice: 8999,
    description: "This artisan-crafted chess board is a true collector’s item, showcasing exceptional craftsmanship and premium materials. Each detail is carefully designed to deliver a luxurious playing experience. Perfect for enthusiasts and collectors, it serves as both a functional game set and a decorative masterpiece.",
    images: [{ url: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca" }],
    stock: 10,
    brand: "HERITAGE KING",
    rating: 5.0,
    numReviews: 45
  },
  {
    title: "PLAYSMART Beginner Chess Kit | Training Chess Board with Guide | Perfect Starter Set for All Ages",
    category: "Toys",
    price: 799,
    originalPrice: 1299,
    description: "Start your chess journey with this complete beginner’s kit. Designed to make learning easy and enjoyable, it includes a user-friendly board and pieces suitable for all ages. This set helps build foundational skills such as strategic thinking, patience, and decision-making, making it an excellent choice for new players.",
    images: [{ url: "https://images.unsplash.com/photo-1523333024218-84346884039d" }],
    stock: 100,
    brand: "PLAYSMART",
    rating: 4.8,
    numReviews: 280
  },
  {
    title: "PROTACT Tournament Chess Set | Official Size Chess Board | Durable & Professional Quality",
    category: "Toys",
    price: 999,
    originalPrice: 1500,
    description: "Built to meet tournament standards, this chess set is ideal for competitive play and serious practice. The high-quality materials ensure durability, while the professional design enhances gameplay. Suitable for clubs, schools, and tournaments, it provides a reliable and consistent playing experience.",
    images: [{ url: "https://images.unsplash.com/photo-1611195974226-a6a9be9dd763" }],
    stock: 150,
    brand: "PROTACT",
    rating: 4.7,
    numReviews: 360
  },
  {
    title: "NEONPLAY LED Chess Board Set | Illuminated Chess Game with Modern Design | Unique Gift Idea",
    category: "Toys",
    price: 2999,
    originalPrice: 4999,
    description: "Bring a futuristic twist to the classic game with this LED chess board set. The illuminated design enhances visibility and adds a unique visual appeal, making every match more exciting. Perfect for modern homes and as a standout gift, this chess set combines innovation with tradition for a truly engaging experience.",
    images: [{ url: "https://images.unsplash.com/photo-1586165368502-1badb97a446b" }],
    stock: 25,
    brand: "NEONPLAY",
    rating: 4.6,
    numReviews: 88
  }
];

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/arshad_ecommerce');
        console.log('Connected to Database...');

        await Product.deleteMany();
        console.log('Existing products cleared!');

        const productsWithSlugs = upgradedProducts.map(p => ({
            ...p,
            slug: p.title
                .toLowerCase()
                .replace(/[^a-z0-9 -]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-')
                .trim('-') + '-' + Date.now() + Math.random().toString(36).substring(7)
        }));

        await Product.insertMany(productsWithSlugs);
        console.log(`${upgradedProducts.length} Premium Products added successfully!`);

    } catch (error) {
        console.error('Error seeding data:', error.message);
    } finally {
        mongoose.disconnect();
        console.log('Disconnected from Database.');
    }
};

seedData();
