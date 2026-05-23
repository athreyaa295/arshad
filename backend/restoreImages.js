const mongoose = require('mongoose');
const Product = require('./models/Product');
require('dotenv').config();

const categoryImages = {
  'Electronics': '/cat_electronics_custom.jpg',
  'Stationery': '/cat_stationary_custom.jpg',
  'Toys': '/cat_toys_custom.jpg',
  'Sports': '/cat_sports_custom.jpg',
  'Accessories': '/cat_sunglasses_custom.jpg',
  'Jewelry': '/cat_jewellery_1776093997575.png',
  'Electrical': '/cat_electrical_1776094124561.png',
  'Fancy': '/fancy.jpg',
  'Home Appliances': '/home_appliances.png',
  'Beauty': 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9',
  'Daily Use': 'https://images.unsplash.com/photo-1600180758890-6b94519a8ba6',
  'Plastic Items': 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a',
  'Silver': 'https://images.unsplash.com/photo-1590080874431-7e04f02fa621',
  'Shoes': 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb',
  'Bags': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62',
  'Clothing': 'https://images.unsplash.com/photo-1612444533730-ee65decbbd1c'
};

const fixImages = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/arshad_ecommerce');
    console.log('Connected to Database...');

    const products = await Product.find();
    console.log(`Found ${products.length} products to update.`);

    for (let product of products) {
      const newUrl = categoryImages[product.category];
      if (newUrl) {
        product.images = [{ url: newUrl }];
        await product.save();
      }
    }

    console.log('All product images restored to local backups!');
  } catch (error) {
    console.error('Error fixing images:', error.message);
  } finally {
    mongoose.disconnect();
    console.log('Disconnected.');
  }
};

fixImages();
