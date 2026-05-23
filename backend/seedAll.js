const mongoose = require('mongoose');
const Product = require('./models/Product');
require('dotenv').config();

const originalProducts = [
  { title: "Balloon", category: "Stationery", price: 10, originalPrice: 15, description: "Colorful latex balloon used for party decoration and celebrations.", images: [{ url: "https://images.unsplash.com/photo-1520975922284-7f2c4c0f1f1a" }], stock: 100, brand: "PartyProps", rating: 4.5, numReviews: 120 },
  { title: "Pen", category: "Stationery", price: 10, originalPrice: 15, description: "Smooth writing ball pen suitable for school and office use.", images: [{ url: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd" }], stock: 500, brand: "Luxor", rating: 4.2, numReviews: 85 },
  { title: "Pencil", category: "Stationery", price: 5, originalPrice: 8, description: "HB graphite pencil used for writing and drawing.", images: [{ url: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338" }], stock: 1000, brand: "Apsara", rating: 4.8, numReviews: 230 },
  { title: "Eraser (Rubber)", category: "Stationery", price: 5, originalPrice: 7, description: "Soft eraser for removing pencil marks cleanly.", images: [{ url: "https://images.unsplash.com/photo-1588072432836-e10032774350" }], stock: 400, brand: "Doms", rating: 4.3, numReviews: 50 },
  { title: "Sharpener", category: "Stationery", price: 5, originalPrice: 10, description: "Metal/plastic sharpener for sharpening pencils.", images: [{ url: "https://images.unsplash.com/photo-1606761568499-6d2451b23c66" }], stock: 300, brand: "Nataraj", rating: 4.1, numReviews: 45 },
  { title: "Scale", category: "Stationery", price: 10, originalPrice: 20, description: "30cm ruler used for drawing straight lines.", images: [{ url: "https://images.unsplash.com/photo-1584697964154-47a1a5d7c1d6" }], stock: 150, brand: "Camel", rating: 4.4, numReviews: 78 },
  { title: "Notebook", category: "Stationery", price: 40, originalPrice: 60, description: "Ruled notebook for writing notes and assignments.", images: [{ url: "https://images.unsplash.com/photo-1519682337058-a94d519337bc" }], stock: 200, brand: "Classmate", rating: 4.7, numReviews: 340 },
  { title: "Sketch Book", category: "Stationery", price: 80, originalPrice: 120, description: "Thick paper sketch book for drawing and art work.", images: [{ url: "https://images.unsplash.com/photo-1544816155-12df9643f363" }], stock: 80, brand: "Navneet", rating: 4.6, numReviews: 92 },
  { title: "Earrings", category: "Jewelry", price: 100, originalPrice: 250, description: "Stylish fashion earrings for women.", images: [{ url: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338" }], stock: 50, brand: "Fancy Gems", rating: 4.5, numReviews: 1200 },
  { title: "Chain", category: "Jewelry", price: 150, originalPrice: 400, description: "Elegant neck chain suitable for daily wear.", images: [{ url: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed" }], stock: 30, brand: "Fancy Gems", rating: 4.3, numReviews: 850 },
  { title: "Watch", category: "Electronics", price: 150, originalPrice: 500, description: "Stylish digital wrist watch.", images: [{ url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30" }], stock: 25, brand: "Fastrack", rating: 4.4, numReviews: 3450 },
  { title: "Power Bank", category: "Electronics", price: 500, originalPrice: 1200, description: "Portable power bank for charging mobile devices.", images: [{ url: "https://images.unsplash.com/photo-1583863788434-e58c5e0f6f0a" }], stock: 40, brand: "Mi", rating: 4.2, numReviews: 12000 },
  { title: "Bulb", category: "Electronics", price: 80, originalPrice: 150, description: "Energy saving LED bulb for home lighting.", images: [{ url: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c" }], stock: 200, brand: "Philips", rating: 4.5, numReviews: 1560 },
  { title: "Wire Cable", category: "Electronics", price: 50, originalPrice: 100, description: "Durable electrical wire cable.", images: [{ url: "https://images.unsplash.com/photo-1616401784845-180882ba9ba8" }], stock: 500, brand: "Havells", rating: 4.0, numReviews: 450 },
  { title: "Cricket Ball", category: "Sports", price: 200, originalPrice: 350, description: "Standard leather cricket ball.", images: [{ url: "https://images.unsplash.com/photo-1531415074968-036ba1b575da" }], stock: 45, brand: "SS", rating: 4.5, numReviews: 890 },
  { title: "Sunglasses", category: "Accessories", price: 150, originalPrice: 400, description: "Stylish UV protection sunglasses.", images: [{ url: "https://images.unsplash.com/photo-1511499767150-a48a237f0083" }], stock: 20, brand: "RayBan Style", rating: 4.3, numReviews: 1200 },
  { title: "Belt", category: "Accessories", price: 120, originalPrice: 300, description: "Leather belt for formal wear.", images: [{ url: "https://images.unsplash.com/photo-1624222247344-550fbadfd940" }], stock: 35, brand: "LeatherCraft", rating: 4.2, numReviews: 530 },
  { title: "Makeup Kit", category: "Beauty", price: 300, originalPrice: 900, description: "Complete makeup set for women.", images: [{ url: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9" }], stock: 15, brand: "Lakme", rating: 4.4, numReviews: 2100 },
  { title: "Toothpaste", category: "Daily Use", price: 50, originalPrice: 70, description: "Daily use toothpaste for oral care.", images: [{ url: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5" }], stock: 300, brand: "Colgate", rating: 4.5, numReviews: 14500 },
  { title: "Soap", category: "Daily Use", price: 30, originalPrice: 45, description: "Bath soap for daily hygiene.", images: [{ url: "https://images.unsplash.com/photo-1600180758890-6b94519a8ba6" }], stock: 500, brand: "Dettol", rating: 4.4, numReviews: 8700 },
  { title: "Brush", category: "Daily Use", price: 20, originalPrice: 40, description: "Toothbrush for oral hygiene.", images: [{ url: "https://images.unsplash.com/photo-1559599101-f09722fb4948" }], stock: 400, brand: "Oral-B", rating: 4.3, numReviews: 3200 },
  { title: "Bucket", category: "Plastic Items", price: 150, originalPrice: 250, description: "Plastic bucket for home use.", images: [{ url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a" }], stock: 120, brand: "Nayasa", rating: 4.1, numReviews: 140 },
  { title: "Mug", category: "Plastic Items", price: 40, originalPrice: 70, description: "Plastic water mug.", images: [{ url: "https://images.unsplash.com/photo-1578894381163-e72c17f1a7a4" }], stock: 200, brand: "Nayasa", rating: 4.0, numReviews: 85 },
  { title: "Silver Plate", category: "Silver", price: 1000, originalPrice: 2500, description: "Traditional silver plate for pooja.", images: [{ url: "https://images.unsplash.com/photo-1590080874431-7e04f02fa621" }], stock: 10, brand: "Ethnic Silver", rating: 4.9, numReviews: 15 },
  { title: "Nike Sports Shoe", category: "Shoes", price: 1200, originalPrice: 4000, description: "Comfortable sports shoe.", images: [{ url: "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb" }], stock: 25, brand: "Nike", rating: 4.7, numReviews: 5400 },
  { title: "Leather Shoe", category: "Shoes", price: 600, originalPrice: 2000, description: "Formal leather shoes.", images: [{ url: "https://images.unsplash.com/photo-1528701800489-20be3c1ea5d6" }], stock: 15, brand: "Bata", rating: 4.5, numReviews: 2310 },
  { title: "School Bag", category: "Bags", price: 300, originalPrice: 800, description: "Durable school backpack.", images: [{ url: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62" }], stock: 45, brand: "Skybags", rating: 4.6, numReviews: 1250 },
  { title: "Hand Kerchief", category: "Clothing", price: 20, originalPrice: 50, description: "Soft cotton hand kerchief.", images: [{ url: "https://images.unsplash.com/photo-1612444533730-ee65decbbd1c" }], stock: 1000, brand: "K-Mart", rating: 4.2, numReviews: 450 }
];

const premiumChess = [
  { title: "ROYALMIND Premium Wooden Chess Board Set", category: "Toys", price: 1499, originalPrice: 2999, description: "Rediscover the timeless charm of chess with this premium handcrafted wooden set...", images: [{ url: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b" }], stock: 45, brand: "ROYALMIND", rating: 4.8, numReviews: 450 },
  { title: "GRANDMASTER Elite Magnetic Chess Board", category: "Toys", price: 899, originalPrice: 1599, description: "Designed for players who love chess on the go, this magnetic chess board ensures a seamless experience anywhere...", images: [{ url: "https://images.unsplash.com/photo-1544816155-12df9643f363" }], stock: 120, brand: "GRANDMASTER", rating: 4.7, numReviews: 320 },
  { title: "KINGSGUARD Luxury Marble Chess Board", category: "Toys", price: 3499, originalPrice: 5999, description: "Add a touch of luxury to your chess experience with this stunning marble chess board...", images: [{ url: "https://images.unsplash.com/photo-1586165368502-1badb97a446b" }], stock: 15, brand: "KINGSGUARD", rating: 4.9, numReviews: 85 },
  { title: "SMARTPLAY Wooden Chess Set for Beginners", category: "Toys", price: 599, originalPrice: 999, description: "Perfectly tailored for beginners, this wooden chess set is an excellent way to introduce children...", images: [{ url: "https://images.unsplash.com/photo-1528819622765-d6bcf132f793" }], stock: 200, brand: "SMARTPLAY", rating: 4.6, numReviews: 150 },
  { title: "CHESSPRO Tournament Standard Chess Board", category: "Toys", price: 1299, originalPrice: 1999, description: "Engineered for serious players, this tournament-standard chess board delivers a professional-grade experience...", images: [{ url: "https://images.unsplash.com/photo-1629910410711-643936934661" }], stock: 50, brand: "CHESSPRO", rating: 4.8, numReviews: 210 },
  { title: "TRAVELMATE Pocket Chess Board Set", category: "Toys", price: 349, originalPrice: 599, description: "Enjoy the game of kings anytime, anywhere with this ultra-compact pocket chess set...", images: [{ url: "https://images.unsplash.com/photo-1604948501466-4e9c1f1b3b5b" }], stock: 150, brand: "TRAVELMATE", rating: 4.4, numReviews: 95 },
  { title: "WOODCRAFT Heritage Chess Board", category: "Toys", price: 2199, originalPrice: 3999, description: "Bring home a piece of tradition with this beautifully handcrafted wooden chess set...", images: [{ url: "https://images.unsplash.com/photo-1544816155-12df9643f363" }], stock: 25, brand: "WOODCRAFT", rating: 4.9, numReviews: 120 },
  { title: "MAGNEX Pro Magnetic Chess Set", category: "Toys", price: 1099, originalPrice: 1899, description: "Experience uninterrupted gameplay with this advanced magnetic chess set...", images: [{ url: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81" }], stock: 80, brand: "MAGNEX", rating: 4.7, numReviews: 180 },
  { title: "LUXEPLAY Glass Chess Board Set", category: "Toys", price: 2499, originalPrice: 4500, description: "Elevate your interior décor with this elegant glass chess board set...", images: [{ url: "https://images.unsplash.com/photo-1523333024218-84346884039d" }], stock: 20, brand: "LUXEPLAY", rating: 4.6, numReviews: 65 },
  { title: "EDUMIND Learning Chess Board for Kids", category: "Toys", price: 499, originalPrice: 799, description: "Help children develop essential cognitive skills with this specially designed learning chess set...", images: [{ url: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca" }], stock: 300, brand: "EDUMIND", rating: 4.8, numReviews: 540 },
  { title: "ROYALCLASSIC Folding Wooden Chess Set", category: "Toys", price: 1350, originalPrice: 2200, description: "This folding wooden chess set combines classic design with modern convenience...", images: [{ url: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b" }], stock: 90, brand: "ROYALCLASSIC", rating: 4.7, numReviews: 230 },
  { title: "URBANPLAY Modern Chess Board Set", category: "Toys", price: 1799, originalPrice: 2999, description: "Designed for contemporary spaces, this modern chess board set features a sleek design...", images: [{ url: "https://images.unsplash.com/photo-1580541832626-2a7131ee809f" }], stock: 40, brand: "URBANPLAY", rating: 4.5, numReviews: 110 },
  { title: "STRATEGIX Advanced Chess Board", category: "Toys", price: 1999, originalPrice: 3500, description: "Take your chess skills to the next level with this advanced training chess board...", images: [{ url: "https://images.unsplash.com/photo-1580541832626-2a7131ee809f" }], stock: 30, brand: "STRATEGIX", rating: 4.8, numReviews: 145 },
  { title: "KIDZFUN Colorful Chess Board Set", category: "Toys", price: 399, originalPrice: 699, description: "Make learning chess exciting for kids with this colorful and engaging chess board set...", images: [{ url: "https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91" }], stock: 250, brand: "KIDZFUN", rating: 4.7, numReviews: 320 },
  { title: "CLASSICWOOD Deluxe Chess Board", category: "Toys", price: 2599, originalPrice: 4500, description: "Enjoy memorable family moments with this deluxe wooden chess board set...", images: [{ url: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b" }], stock: 35, brand: "CLASSICWOOD", rating: 4.9, numReviews: 180 },
  { title: "POCKETPRO Mini Magnetic Chess Set", category: "Toys", price: 299, originalPrice: 499, description: "Designed for ultimate portability, this mini magnetic chess set is perfect for travel...", images: [{ url: "https://images.unsplash.com/photo-1611195974226-a6a9be9dd763" }], stock: 500, brand: "POCKETPRO", rating: 4.3, numReviews: 410 },
  { title: "HERITAGE KING Artisan Chess Board", category: "Toys", price: 4999, originalPrice: 8999, description: "This artisan-crafted chess board is a true collector’s item...", images: [{ url: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca" }], stock: 10, brand: "HERITAGE KING", rating: 5.0, numReviews: 45 },
  { title: "PLAYSMART Beginner Chess Kit", category: "Toys", price: 799, originalPrice: 1299, description: "Start your chess journey with this complete beginner’s kit...", images: [{ url: "https://images.unsplash.com/photo-1523333024218-84346884039d" }], stock: 100, brand: "PLAYSMART", rating: 4.8, numReviews: 280 },
  { title: "PROTACT Tournament Chess Set", category: "Toys", price: 999, originalPrice: 1500, description: "Built to meet tournament standards, this chess set is ideal for competitive play...", images: [{ url: "https://images.unsplash.com/photo-1611195974226-a6a9be9dd763" }], stock: 150, brand: "PROTACT", rating: 4.7, numReviews: 360 },
  { title: "NEONPLAY LED Chess Board Set", category: "Toys", price: 2999, originalPrice: 4999, description: "Bring a futuristic twist to the classic game with this LED chess board set...", images: [{ url: "https://images.unsplash.com/photo-1586165368502-1badb97a446b" }], stock: 25, brand: "NEONPLAY", rating: 4.6, numReviews: 88 }
];

const premiumLudo = [
  { title: "PLAYKING Classic Ludo Board Game", category: "Toys", price: 299, originalPrice: 599, description: "Bring home endless fun with this classic Ludo board game designed for players of all ages...", images: [{ url: "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09" }], brand: "PLAYKING", rating: 4.5, numReviews: 120, stock: 100 },
  { title: "FUNZONE Premium Ludo Game Set", category: "Toys", price: 499, originalPrice: 899, description: "Experience vibrant gameplay with this premium Ludo set featuring bright, eye-catching colors...", images: [{ url: "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09" }], brand: "FUNZONE", rating: 4.7, numReviews: 85, stock: 50 },
  { title: "TRAVELFUN Mini Ludo Board", category: "Toys", price: 149, originalPrice: 249, description: "Enjoy your favorite game anywhere with this compact and portable mini Ludo board...", images: [{ url: "https://images.unsplash.com/photo-1544816155-12df9643f363" }], brand: "TRAVELFUN", rating: 4.2, numReviews: 45, stock: 200 },
  { title: "ROYALPLAY Wooden Ludo Board Game", category: "Toys", price: 799, originalPrice: 1299, description: "Upgrade your gaming experience with this beautifully crafted wooden Ludo board...", images: [{ url: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b" }], brand: "ROYALPLAY", rating: 4.8, numReviews: 210, stock: 30 },
  { title: "KIDZJOY Colorful Ludo Game Set", category: "Toys", price: 349, originalPrice: 599, description: "Make learning and playing fun with this colorful Ludo set designed especially for kids...", images: [{ url: "https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91" }], brand: "KIDZJOY", rating: 4.6, numReviews: 320, stock: 150 },
  { title: "MAGNEX Magnetic Ludo Board", category: "Toys", price: 549, originalPrice: 999, description: "Play Ludo anywhere without worrying about losing pieces with this magnetic board...", images: [{ url: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81" }], brand: "MAGNEX", rating: 4.7, numReviews: 180, stock: 80 },
  { title: "FAMILYTIME Deluxe Ludo Game Set", category: "Toys", price: 649, originalPrice: 1199, description: "Designed for maximum enjoyment, this deluxe Ludo set features a large board...", images: [{ url: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca" }], brand: "FAMILYTIME", rating: 4.9, numReviews: 450, stock: 40 },
  { title: "SMARTPLAY Educational Ludo Board", category: "Toys", price: 399, originalPrice: 699, description: "More than just a game, this Ludo set helps develop strategic thinking skills...", images: [{ url: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca" }], brand: "SMARTPLAY", rating: 4.6, numReviews: 95, stock: 120 },
  { title: "URBANFUN Modern Ludo Game Set", category: "Toys", price: 599, originalPrice: 999, description: "This modern Ludo board features a sleek and minimal design...", images: [{ url: "https://images.unsplash.com/photo-1580541832626-2a7131ee809f" }], brand: "URBANFUN", rating: 4.5, numReviews: 65, stock: 25 },
  { title: "GIFTJOY Premium Ludo Board Game", category: "Toys", price: 449, originalPrice: 799, description: "Looking for the perfect gift? This premium Ludo game set is a great choice...", images: [{ url: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b" }], brand: "GIFTJOY", rating: 4.8, numReviews: 540, stock: 90 }
];

const premiumCars = [
  { title: "SPEEDSTER Mini Die-Cast Toy Car", category: "Toys", price: 199, originalPrice: 399, description: "Experience the thrill of speed with this realistic die-cast toy car...", images: [{ url: "https://images.unsplash.com/photo-1605893477799-b99e3b8b93b4" }], brand: "SPEEDSTER", rating: 4.8, numReviews: 780, stock: 60 },
  { title: "TURBORACER Pull Back Toy Car", category: "Toys", price: 149, originalPrice: 299, description: "Enjoy high-speed fun with this pull-back toy car that requires no batteries...", images: [{ url: "https://images.unsplash.com/photo-1620207418302-439b387441b0" }], brand: "TURBORACER", rating: 4.3, numReviews: 210, stock: 30 },
  { title: "MONSTERWHEEL Big Tire Toy Car", category: "Toys", price: 349, originalPrice: 699, description: "Take playtime off-road with this monster wheel toy car designed for adventures...", images: [{ url: "https://images.unsplash.com/photo-1605893477799-b99e3b8b93b4" }], brand: "MONSTERWHEEL", rating: 4.1, numReviews: 540, stock: 15 },
  { title: "LIGHTRIDE LED Toy Car", category: "Toys", price: 249, originalPrice: 499, description: "Make playtime more exciting with this LED toy car featuring flashing lights...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "LIGHTRIDE", rating: 4.6, numReviews: 120, stock: 25 },
  { title: "REMOTEX RC Toy Car", category: "Toys", price: 899, originalPrice: 1599, description: "Take control of speed with this remote-controlled toy car for racing action...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "REMOTEX", rating: 4.7, numReviews: 850, stock: 50 },
  { title: "CITYDRIVE Mini Toy Car Set | Pack of 5", category: "Toys", price: 499, originalPrice: 999, description: "This set of mini toy cars is perfect for kids who love variety...", images: [{ url: "https://images.unsplash.com/photo-1605893477799-b99e3b8b93b4" }], brand: "CITYDRIVE", rating: 4.5, numReviews: 1200, stock: 40 },
  { title: "POWERTRUCK Heavy Duty Toy Car", category: "Toys", price: 599, originalPrice: 1199, description: "Inspired by real construction vehicles, this heavy-duty toy car is built for play...", images: [{ url: "https://images.unsplash.com/photo-1620207418302-439b387441b0" }], brand: "POWERTRUCK", rating: 4.4, numReviews: 320, stock: 35 },
  { title: "STUNTMAX 360° Toy Car", category: "Toys", price: 399, originalPrice: 799, description: "Perform amazing tricks with this 360-degree stunt toy car...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "STUNTMAX", rating: 4.2, numReviews: 530, stock: 20 },
  { title: "ECOFUN Friction Powered Toy Car", category: "Toys", price: 199, originalPrice: 349, description: "This friction-powered toy car offers simple yet exciting gameplay...", images: [{ url: "https://images.unsplash.com/photo-1605893477799-b99e3b8b93b4" }], brand: "ECOFUN", rating: 4.5, numReviews: 14500, stock: 300 },
  { title: "LUXEDRIVE Premium Sports Toy Car", category: "Toys", price: 449, originalPrice: 849, description: "Designed with a sleek and stylish look, perfect for play and display...", images: [{ url: "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb" }], brand: "LUXEDRIVE", rating: 4.9, numReviews: 15, stock: 10 }
];

const premiumTrucks = [
  { title: "HEAVYLOAD Construction Toy Lorry", category: "Toys", price: 499, originalPrice: 999, description: "Designed to mimic real construction vehicles, delivering an authentic experience...", images: [{ url: "https://images.unsplash.com/photo-1620207418302-439b387441b0" }], brand: "HEAVYLOAD", rating: 4.5, numReviews: 140, stock: 120 },
  { title: "MEGACARRIER Big Size Toy Lorry", category: "Toys", price: 699, originalPrice: 1299, description: "This large-size toy lorry is perfect for kids who love big vehicles...", images: [{ url: "https://images.unsplash.com/photo-1620207418302-439b387441b0" }], brand: "MEGACARRIER", rating: 4.1, numReviews: 85, stock: 200 },
  { title: "LOADMASTER Pull Back Toy Lorry", category: "Toys", price: 349, originalPrice: 599, description: "Experience fast-paced fun with this pull-back toy lorry...", images: [{ url: "https://images.unsplash.com/photo-1620207418302-439b387441b0" }], brand: "LOADMASTER", rating: 4.3, numReviews: 210, stock: 30 },
  { title: "CITYTRANSPORT Mini Toy Lorry Set", category: "Toys", price: 549, originalPrice: 999, description: "This mini lorry set offers multiple vehicles for endless fun...", images: [{ url: "https://images.unsplash.com/photo-1605893477799-b99e3b8b93b4" }], brand: "CITYTRANSPORT", rating: 4.6, numReviews: 1250, stock: 45 },
  { title: "POWERTRUCK Heavy Duty Toy Lorry", category: "Toys", price: 599, originalPrice: 1199, description: "Built for tough play, featuring strong wheels and a rugged body...", images: [{ url: "https://images.unsplash.com/photo-1620207418302-439b387441b0" }], brand: "POWERTRUCK", rating: 4.4, numReviews: 1200, stock: 20 },
  { title: "LIGHTHAUL LED Toy Lorry", category: "Toys", price: 399, originalPrice: 799, description: "Make playtime exciting with this LED toy lorry featuring flashing lights...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "LIGHTHAUL", rating: 4.2, numReviews: 530, stock: 35 },
  { title: "REMOTEX RC Toy Lorry", category: "Toys", price: 1299, originalPrice: 2499, description: "Take full control with this remote-controlled toy lorry...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "REMOTEX", rating: 4.7, numReviews: 2100, stock: 15 },
  { title: "OFFROAD HAULER Toy Lorry", category: "Toys", price: 649, originalPrice: 1199, description: "Designed for adventure, featuring large wheels for any terrain...", images: [{ url: "https://images.unsplash.com/photo-1620207418302-439b387441b0" }], brand: "OFFROAD HAULER", rating: 4.1, numReviews: 14500, stock: 300 },
  { title: "CARGOMAX Transport Toy Lorry", category: "Toys", price: 549, originalPrice: 999, description: "Versatile toy lorry doubles as a transport vehicle...", images: [{ url: "https://images.unsplash.com/photo-1620207418302-439b387441b0" }], brand: "CARGOMAX", rating: 4.3, numReviews: 8700, stock: 500 },
  { title: "LUXEHAUL Premium Toy Lorry", category: "Toys", price: 799, originalPrice: 1499, description: "Crafted with attention to detail, featuring realistic design...", images: [{ url: "https://images.unsplash.com/photo-1620207418302-439b387441b0" }], brand: "LUXEHAUL", rating: 4.5, numReviews: 3200, stock: 400 }
];

const premiumHelicopters = [
  { title: "SKYFLY Hand-Controlled RC Helicopter Toy", category: "Toys", price: 899, originalPrice: 1599, description: "Experience futuristic flying fun with motion sensor technology...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "SKYFLY", rating: 4.4, numReviews: 140, stock: 120 },
  { title: "AEROBOOST Remote Control Helicopter", category: "Toys", price: 1299, originalPrice: 2499, description: "Take flight with high-performance stability and easy controls...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "AEROBOOST", rating: 4.0, numReviews: 85, stock: 200 },
  { title: "FLASHWING LED Flying Helicopter Toy", category: "Toys", price: 649, originalPrice: 1199, description: "Light up the sky with vibrant flashing lights during flight...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "FLASHWING", rating: 4.9, numReviews: 15, stock: 10 },
  { title: "MINIAIR Pocket Helicopter Toy", category: "Toys", price: 349, originalPrice: 599, description: "Compact size makes it easy to carry for quick flying fun...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "MINIAIR", rating: 4.7, numReviews: 5400, stock: 25 },
  { title: "POWERFLY Rechargeable Helicopter Toy", category: "Toys", price: 799, originalPrice: 1499, description: "Enjoy extended flying sessions with rechargeable convenience...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "POWERFLY", rating: 4.5, numReviews: 2310, stock: 15 },
  { title: "HANDYFLY Gesture Control Helicopter", category: "Toys", price: 699, originalPrice: 1249, description: "Control your helicopter with just your hand movement...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "HANDYFLY", rating: 4.6, numReviews: 1250, stock: 45 },
  { title: "SKYDRIFT Beginner RC Helicopter", category: "Toys", price: 849, originalPrice: 1500, description: "Excellent stability and easy controls for new pilots...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "SKYDRIFT", rating: 4.2, numReviews: 450, stock: 1000 },
  { title: "TURBOFLY Stunt Helicopter Toy", category: "Toys", price: 1199, originalPrice: 2199, description: "Thrilling aerial tricks with 360-degree rotations...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "TURBOFLY", rating: 4.8, numReviews: 540, stock: 30 },
  { title: "AEROKID Safe Indoor Helicopter Toy", category: "Toys", price: 499, originalPrice: 899, description: "Crash-resistant design perfect for younger children indoors...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "AEROKID", rating: 4.7, numReviews: 320, stock: 90 },
  { title: "NEONFLY Premium LED RC Helicopter", category: "Toys", price: 1499, originalPrice: 2999, description: "Stylish neon lighting effects with balanced flight...", images: [{ url: "https://images.unsplash.com/photo-1603398938378-e54a7c2f8f24" }], brand: "NEONFLY", rating: 4.6, numReviews: 88, stock: 25 }
];

const allProducts = [
    ...originalProducts,
    ...premiumChess,
    ...premiumLudo,
    ...premiumCars,
    ...premiumTrucks,
    ...premiumHelicopters
];

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/arshad_ecommerce');
        console.log('Connected to Database...');

        await Product.deleteMany();
        console.log('Existing products cleared!');

        const productsWithSlugs = allProducts.map(p => ({
            ...p,
            slug: p.title
                .toLowerCase()
                .replace(/[^a-z0-9 -]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-')
                .trim('-') + '-' + Date.now() + Math.random().toString(36).substring(7)
        }));

        await Product.insertMany(productsWithSlugs);
        console.log(`${allProducts.length} Total Products added successfully!`);

    } catch (error) {
        console.error('Error seeding data:', error.message);
    } finally {
        mongoose.disconnect();
        console.log('Disconnected from Database.');
    }
};

seedData();
