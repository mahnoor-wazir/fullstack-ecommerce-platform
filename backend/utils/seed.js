const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const db = require('../config/db');

// Models (for Mongo cleanup/inserts)
const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');

const seedData = async () => {
  try {
    console.log('Seeding process started...');

    // Load environment variables (in case run standalone)
    require('dotenv').config();

    // Ensure connection is established
    await db.connectDB();

    // Hashed passwords
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const userPassword = await bcrypt.hash('user123', salt);

    // Initial Users
    const users = [
      {
        _id: '507f1f77bcf86cd799439011',
        name: 'Shop Admin',
        email: 'admin@store.com',
        password: adminPassword,
        isAdmin: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439012',
        name: 'Regular Customer',
        email: 'user@store.com',
        password: userPassword,
        isAdmin: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    // Initial Products with high-quality Unsplash URLs
    const products = [
      {
        _id: '507f1f77bcf86cd799439021',
        name: 'Premium Wireless Headphones',
        description: 'Immersive sound with hybrid active noise cancellation, 40-hour battery life, and comfortable memory foam earcups.',
        price: 199.99,
        originalPrice: 249.99,
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
          'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800'
        ],
        category: 'Electronics',
        stock: 12,
        rating: 4.8,
        numReviews: 2,
        featured: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439022',
        name: 'Minimalist Smart Watch',
        description: 'Sleek design with dynamic fitness tracking, heart rate monitoring, sleep analysis, and water resistance up to 50m.',
        price: 129.99,
        originalPrice: 159.99,
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
          'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800'
        ],
        category: 'Electronics',
        stock: 8,
        rating: 4.5,
        numReviews: 1,
        featured: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439023',
        name: 'Classic Trench Coat',
        description: 'Water-resistant double-breasted coat made from organic cotton twill. A timeless design for everyday layering.',
        price: 149.99,
        originalPrice: 149.99,
        images: [
          'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800',
          'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=800'
        ],
        category: 'Fashion',
        stock: 15,
        rating: 4.6,
        numReviews: 0,
        featured: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439024',
        name: 'Ergonomic Mechanical Keyboard',
        description: 'Aluminum chassis keyboard with hot-swappable tactile switches, RGB backlighting, and Bluetooth multi-device support.',
        price: 89.99,
        originalPrice: 109.99,
        images: [
          'https://images.unsplash.com/photo-1618384887929-16ec33faf9c1?w=800',
          'https://images.unsplash.com/photo-1595225476474-87563907a212?w=800'
        ],
        category: 'Electronics',
        stock: 5,
        rating: 4.9,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439025',
        name: 'Handcrafted Ceramic Vases',
        description: 'Set of three earth-toned ceramic vases, textured and glazed by hand. Ideal for dry stems or mantelpiece decor.',
        price: 45.00,
        originalPrice: 55.00,
        images: [
          'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?w=800',
          'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=800'
        ],
        category: 'Home Decor',
        stock: 20,
        rating: 4.2,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439026',
        name: 'Premium Canvas Backpack',
        description: 'Heavy-duty waxed canvas backpack with vegetable-tanned leather straps, padded laptop compartment, and water-repellent lining.',
        price: 79.99,
        originalPrice: 99.99,
        images: [
          'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',
          'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800'
        ],
        category: 'Accessories',
        stock: 10,
        rating: 4.7,
        numReviews: 1,
        featured: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439027',
        name: 'Retro Sunglasses',
        description: 'Polarized sunglasses with acetate frame and UV400 protection. Elegant vintage shape that suits all face profiles.',
        price: 35.00,
        originalPrice: 45.00,
        images: [
          'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800'
        ],
        category: 'Accessories',
        stock: 30,
        rating: 4.4,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439028',
        name: 'Cozy Oversized Hoodie',
        description: 'Made from heavyweight organic cotton French terry. Boxy fit with dropped shoulders and thick ribbing details.',
        price: 59.99,
        originalPrice: 59.99,
        images: [
          'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800'
        ],
        category: 'Fashion',
        stock: 14,
        rating: 4.3,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943903a',
        name: 'Wireless Noise-Cancelling Earbuds',
        description: 'True wireless earbuds with active noise cancellation, touch control, and sweat resistance. Up to 28 hours playtime with case.',
        price: 79.99,
        originalPrice: 99.99,
        images: [
          'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800',
          'https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=800'
        ],
        category: 'Electronics',
        stock: 15,
        rating: 4.6,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943903b',
        name: '4K Ultra HD Projector',
        description: 'Home theater cinematic experience with 4K resolution, 3000 lumens brightness, and built-in stereo speakers.',
        price: 299.99,
        originalPrice: 349.99,
        images: [
          'https://images.unsplash.com/photo-1535016120720-40c646be5580?w=800'
        ],
        category: 'Electronics',
        stock: 5,
        rating: 4.7,
        numReviews: 0,
        featured: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943903c',
        name: 'Ergonomic Wireless Mouse',
        description: 'Comfortable vertical mouse designed to reduce wrist strain, featuring customizable buttons and multi-device connection.',
        price: 49.99,
        originalPrice: 59.99,
        images: [
          'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800'
        ],
        category: 'Electronics',
        stock: 25,
        rating: 4.4,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943903d',
        name: 'Smart Home Security Camera',
        description: '1080p HD camera with motion detection, two-way audio, color night vision, and integration with Alexa and Google Assistant.',
        price: 69.99,
        originalPrice: 79.99,
        images: [
          'https://images.unsplash.com/photo-1558002038-1055907df827?w=800'
        ],
        category: 'Electronics',
        stock: 10,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943903e',
        name: 'Portable Bluetooth Speaker',
        description: 'IPX7 waterproof wireless speaker delivering powerful bass and 360-degree sound. Ideal for outdoor adventures.',
        price: 45.99,
        originalPrice: 54.99,
        images: [
          'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800'
        ],
        category: 'Electronics',
        stock: 18,
        rating: 4.3,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943903f',
        name: 'Dual Monitor Stand Mount',
        description: 'Heavy-duty gas spring monitor arm mount for dual screens, fully adjustable height and tilt for perfect ergonomics.',
        price: 39.99,
        originalPrice: 49.99,
        images: [
          'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800'
        ],
        category: 'Electronics',
        stock: 12,
        rating: 4.2,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943904a',
        name: 'Premium Leather Jacket',
        description: 'Classic fit motorcycle jacket made from supple full-grain sheepskin leather with durable steel hardware.',
        price: 189.99,
        originalPrice: 219.99,
        images: [
          'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800'
        ],
        category: 'Fashion',
        stock: 8,
        rating: 4.8,
        numReviews: 0,
        featured: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943904b',
        name: 'Organic Linen Summer Shirt',
        description: 'Breathable and lightweight long-sleeve shirt crafted from 100% organic linen. Relaxed collar design.',
        price: 42.5,
        originalPrice: 49.99,
        images: [
          'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800'
        ],
        category: 'Fashion',
        stock: 20,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943904c',
        name: 'Knit Wool Sweater',
        description: 'Soft, cozy crewneck knit sweater made from responsibly sourced Merino wool. Perfect for winter styling.',
        price: 75,
        originalPrice: 89.99,
        images: [
          'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800'
        ],
        category: 'Fashion',
        stock: 14,
        rating: 4.6,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943904d',
        name: 'Tailored Slim Fit Chinos',
        description: 'Modern flat-front chinos crafted from stretch cotton twill for all-day comfort and style.',
        price: 49.99,
        originalPrice: 59.99,
        images: [
          'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800'
        ],
        category: 'Fashion',
        stock: 16,
        rating: 4.4,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943904e',
        name: 'Denim Trucker Jacket',
        description: 'Iconic jean jacket made from rigid organic cotton denim with a button-up front and chest pockets.',
        price: 65,
        originalPrice: 75,
        images: [
          'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800'
        ],
        category: 'Fashion',
        stock: 10,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943904f',
        name: 'Premium Silk Scarf',
        description: 'Elegant 100% silk scarf featuring a hand-painted floral motif, perfect for adding color to any outfit.',
        price: 29.99,
        originalPrice: 39.99,
        images: [
          'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800'
        ],
        category: 'Fashion',
        stock: 25,
        rating: 4.3,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943905a',
        name: 'Classic Leather Wallet',
        description: 'Slim bifold wallet made from vegetable-tanned leather, featuring RFID blocking and quick-access card slots.',
        price: 39.99,
        originalPrice: 49.99,
        images: [
          'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800'
        ],
        category: 'Accessories',
        stock: 30,
        rating: 4.7,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943905b',
        name: 'Minimalist Silver Ring',
        description: 'Hand-polished band ring crafted from 925 sterling silver, suitable for stacking or standalone wear.',
        price: 25,
        originalPrice: 35,
        images: [
          'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800'
        ],
        category: 'Accessories',
        stock: 40,
        rating: 4.4,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943905c',
        name: 'Premium Duffle Bag',
        description: 'Durable travel bag with water-resistant fabric, heavy-duty metal zippers, and adjustable shoulder straps.',
        price: 95,
        originalPrice: 119.99,
        images: [
          'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800'
        ],
        category: 'Accessories',
        stock: 12,
        rating: 4.6,
        numReviews: 0,
        featured: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943905d',
        name: 'Vintage Brass Watch',
        description: 'Charming timepiece with a brushed brass finish casing, genuine leather strap, and Japanese quartz movement.',
        price: 115,
        originalPrice: 145,
        images: [
          'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800'
        ],
        category: 'Accessories',
        stock: 7,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943905e',
        name: 'Wool Felt Fedora Hat',
        description: 'Elegant and stylish wool hat with a leather sweatband and ribbon detail. Ideal for autumn and winter styling.',
        price: 45,
        originalPrice: 55,
        images: [
          'https://images.unsplash.com/photo-1514327605112-b887c0e61c0a?w=800'
        ],
        category: 'Accessories',
        stock: 15,
        rating: 4.2,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943905f',
        name: 'Stainless Steel Water Bottle',
        description: 'Vacuum-insulated double-wall water bottle that keeps drinks cold for 24 hours or hot for 12 hours.',
        price: 24.99,
        originalPrice: 29.99,
        images: [
          'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800'
        ],
        category: 'Accessories',
        stock: 50,
        rating: 4.8,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943906a',
        name: 'Modern Desk Organizer',
        description: 'Minimalist desk organizer crafted from natural bamboo with dedicated slots for phone, pens, and mail.',
        price: 29.99,
        originalPrice: 39.99,
        images: [
          'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=800'
        ],
        category: 'Home Decor',
        stock: 22,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943906b',
        name: 'Abstract Canvas Wall Art',
        description: 'Stretched and framed abstract painting on canvas with cool blue and gold leaf accents. Ready to hang.',
        price: 85,
        originalPrice: 99.99,
        images: [
          'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800'
        ],
        category: 'Home Decor',
        stock: 8,
        rating: 4.7,
        numReviews: 0,
        featured: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943906c',
        name: 'Scented Soy Candle Set',
        description: 'Set of three hand-poured soy candles in glass jars. Scents include Lavender Breeze, Sandalwood, and Citrus Sage.',
        price: 32,
        originalPrice: 38,
        images: [
          'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=800'
        ],
        category: 'Home Decor',
        stock: 35,
        rating: 4.6,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943906d',
        name: 'Geometric Tufted Rug',
        description: 'Soft, hand-tufted cotton rug featuring a neutral geometric design. Perfect for adding warmth to living spaces.',
        price: 120,
        originalPrice: 150,
        images: [
          'https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=800'
        ],
        category: 'Home Decor',
        stock: 10,
        rating: 4.4,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943906e',
        name: 'Handwoven Rattan Laundry Basket',
        description: 'Eco-friendly, stylish handwoven storage basket with handles and a removable cotton liner.',
        price: 49.99,
        originalPrice: 59.99,
        images: [
          'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?w=800'
        ],
        category: 'Home Decor',
        stock: 15,
        rating: 4.3,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd79943906f',
        name: 'Aromatic Reed Diffuser',
        description: 'Long-lasting reed diffuser with natural essential oils to bring a continuous calming aroma to your room.',
        price: 27.5,
        originalPrice: 35,
        images: [
          'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800'
        ],
        category: 'Home Decor',
        stock: 25,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439070',
        name: 'Wireless Charging Pad',
        description: 'Fast wireless charger compatible with iOS and Android devices. Sleek profile with non-slip rubber grip.',
        price: 24.99,
        originalPrice: 29.99,
        images: [
          'https://images.unsplash.com/photo-1622445262465-2481c4574875?w=800'
        ],
        category: 'Electronics',
        stock: 15,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439071',
        name: 'Noise-Cancelling USB Microphone',
        description: 'Studio-quality USB condenser microphone for gaming, streaming, podcasting, and voiceover work.',
        price: 59.99,
        originalPrice: 74.99,
        images: [
          'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800'
        ],
        category: 'Electronics',
        stock: 12,
        rating: 4.6,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439072',
        name: 'Smart LED Light Strip',
        description: 'RGB color changing LED strip light, app-controlled and compatible with smart home voice assistants.',
        price: 19.99,
        originalPrice: 24.99,
        images: [
          'https://images.unsplash.com/photo-1565814636199-ae8133055c1c?w=800'
        ],
        category: 'Electronics',
        stock: 30,
        rating: 4.3,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439073',
        name: 'Mini Handheld Gimbal Stabilizer',
        description: '3-axis smartphone gimbal stabilizer for capturing ultra-smooth cinematic video footage on the go.',
        price: 89.00,
        originalPrice: 109.00,
        images: [
          'https://images.unsplash.com/photo-1588444839799-eaa4342279e1?w=800'
        ],
        category: 'Electronics',
        stock: 8,
        rating: 4.4,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439074',
        name: 'Ultra-Slim Power Bank',
        description: '10000mAh external battery pack with high-speed USB-C charging, pocket-sized for travel convenience.',
        price: 34.99,
        originalPrice: 39.99,
        images: [
          'https://images.unsplash.com/photo-1609592424109-dd9892f1b17c?w=800'
        ],
        category: 'Electronics',
        stock: 20,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439075',
        name: 'Smart Wi-Fi Plug Socket',
        description: 'Smart outlet plug enabling remote app control and scheduling for household appliances and lamps.',
        price: 14.99,
        originalPrice: 19.99,
        images: [
          'https://images.unsplash.com/photo-1558002038-1055907df827?w=800'
        ],
        category: 'Electronics',
        stock: 25,
        rating: 4.2,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439080',
        name: 'Premium Denim Jeans',
        description: 'Classic straight-leg jeans made from durable heavyweight organic cotton denim. Built to last.',
        price: 69.99,
        originalPrice: 79.99,
        images: [
          'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800'
        ],
        category: 'Fashion',
        stock: 18,
        rating: 4.6,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439081',
        name: 'Casual Canvas Sneakers',
        description: 'Versatile low-top canvas sneakers with cushioned insoles for everyday comfort and style.',
        price: 45.00,
        originalPrice: 55.00,
        images: [
          'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800'
        ],
        category: 'Fashion',
        stock: 22,
        rating: 4.4,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439082',
        name: 'Waterproof Windbreaker Jacket',
        description: 'Lightweight, packable windbreaker with a water-resistant shell, adjustable hood, and zip pockets.',
        price: 55.00,
        originalPrice: 65.00,
        images: [
          'https://images.unsplash.com/photo-1548883354-7622d03aca27?w=800'
        ],
        category: 'Fashion',
        stock: 10,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439083',
        name: 'Classic Leather Belt',
        description: 'Genuine full-grain leather belt with a solid brass buckle. Timeless addition to any wardrobe.',
        price: 29.99,
        originalPrice: 34.99,
        images: [
          'https://images.unsplash.com/photo-1624222247344-550fb8ecf7db?w=800'
        ],
        category: 'Fashion',
        stock: 15,
        rating: 4.3,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439084',
        name: 'Summer Straw Sun Hat',
        description: 'Breathable woven straw hat featuring a wide brim for excellent sun protection at the beach.',
        price: 24.50,
        originalPrice: 29.99,
        images: [
          'https://images.unsplash.com/photo-1572451479139-6a308211d8be?w=800'
        ],
        category: 'Fashion',
        stock: 12,
        rating: 4.2,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439085',
        name: 'Cozy Wool Socks Set',
        description: 'Pack of three pairs of thick, warm crew socks crafted from a soft Merino wool blend.',
        price: 18.00,
        originalPrice: 22.00,
        images: [
          'https://images.unsplash.com/photo-1582966772680-860e372bb558?w=800'
        ],
        category: 'Fashion',
        stock: 40,
        rating: 4.6,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439086',
        name: 'Athletic Compression Shorts',
        description: 'Moisture-wicking, stretchy compression shorts designed for optimal athletic performance and support.',
        price: 22.99,
        originalPrice: 27.99,
        images: [
          'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800'
        ],
        category: 'Fashion',
        stock: 25,
        rating: 4.4,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439090',
        name: 'Leather Passport Holder',
        description: 'Sleek travel wallet crafted from genuine leather, with compartments for passport, tickets, and cards.',
        price: 19.99,
        originalPrice: 24.99,
        images: [
          'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?w=800'
        ],
        category: 'Accessories',
        stock: 15,
        rating: 4.6,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439091',
        name: 'Premium Polarized Sunglasses',
        description: 'Sporty sunglasses with high-performance polarized lenses and lightweight impact-resistant frames.',
        price: 49.99,
        originalPrice: 59.99,
        images: [
          'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800'
        ],
        category: 'Accessories',
        stock: 20,
        rating: 4.7,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439092',
        name: 'Compact Travel Umbrella',
        description: 'Windproof folding umbrella with auto open/close mechanism and water-repellent canopy.',
        price: 18.50,
        originalPrice: 22.00,
        images: [
          'https://images.unsplash.com/photo-1522441815192-d9f04eb0615c?w=800'
        ],
        category: 'Accessories',
        stock: 35,
        rating: 4.3,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439093',
        name: 'Stainless Steel Cufflinks',
        description: 'Elegant stainless steel cufflinks with a polished silver-tone finish. Comes in a velvet gift box.',
        price: 29.99,
        originalPrice: 39.99,
        images: [
          'https://images.unsplash.com/photo-1590580753048-cb542aa78550?w=800'
        ],
        category: 'Accessories',
        stock: 10,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439094',
        name: 'Canvas Cosmetic Organizer',
        description: 'Spacious travel makeup bag with internal dividers and brush loops, made from washable cotton canvas.',
        price: 15.99,
        originalPrice: 19.99,
        images: [
          'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800'
        ],
        category: 'Accessories',
        stock: 25,
        rating: 4.4,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439095',
        name: 'Brass Key Organizer',
        description: 'Minimalist brass keyholder that keeps your keys silent, organized, and pocket-friendly.',
        price: 22.00,
        originalPrice: 28.00,
        images: [
          'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=800'
        ],
        category: 'Accessories',
        stock: 15,
        rating: 4.3,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439096',
        name: 'Insulated Travel Mug',
        description: 'Double-walled travel mug with leak-proof lid, designed to keep coffee hot on your morning commute.',
        price: 21.99,
        originalPrice: 26.99,
        images: [
          'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=800'
        ],
        category: 'Accessories',
        stock: 30,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439100',
        name: 'Macrame Wall Hanging',
        description: 'Boho-chic woven cotton macrame wall tapestry, handmade on a natural wooden dowel.',
        price: 26.99,
        originalPrice: 32.99,
        images: [
          'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=800'
        ],
        category: 'Home Decor',
        stock: 12,
        rating: 4.4,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439101',
        name: 'Minimalist Wall Clock',
        description: 'Silent non-ticking wall clock with a matte finish frame and clean Scandinavian design.',
        price: 34.00,
        originalPrice: 42.00,
        images: [
          'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=800'
        ],
        category: 'Home Decor',
        stock: 8,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439102',
        name: 'Handmade Ceramic Coasters',
        description: 'Set of 4 absorbent ceramic coasters with cork backing to protect tabletops. Earthy glazed finish.',
        price: 18.00,
        originalPrice: 24.00,
        images: [
          'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?w=800'
        ],
        category: 'Home Decor',
        stock: 20,
        rating: 4.3,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439103',
        name: 'Velvet Throw Pillow Covers',
        description: 'Set of 2 soft velvet cushion covers with invisible zippers. Adds a touch of luxury to your sofa.',
        price: 15.99,
        originalPrice: 19.99,
        images: [
          'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800'
        ],
        category: 'Home Decor',
        stock: 30,
        rating: 4.6,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439104',
        name: 'Hanging Glass Terrarium',
        description: 'Elegant teardrop glass terrarium for succulents or air plants, with rope for hanging.',
        price: 22.50,
        originalPrice: 27.00,
        images: [
          'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800'
        ],
        category: 'Home Decor',
        stock: 15,
        rating: 4.4,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439105',
        name: 'Bamboo Serving Tray Set',
        description: 'Set of 2 nesting serving trays made from natural bamboo, featuring integrated carrying handles.',
        price: 28.99,
        originalPrice: 35.00,
        images: [
          'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=800'
        ],
        category: 'Home Decor',
        stock: 10,
        rating: 4.3,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439106',
        name: 'Handwoven Seagrass Plant Basket',
        description: 'Foldable seagrass belly basket with handles, perfect as a plant pot cover or blanket storage.',
        price: 19.99,
        originalPrice: 24.99,
        images: [
          'https://images.unsplash.com/photo-1535158498870-ab8700498870?w=800'
        ],
        category: 'Home Decor',
        stock: 25,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439107',
        name: 'Eucalyptus Fragrance Reed Diffuser',
        description: 'Refreshing eucalyptus reed diffuser set for home aromatherapy and continuous light scenting.',
        price: 24.00,
        originalPrice: 29.99,
        images: [
          'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800'
        ],
        category: 'Home Decor',
        stock: 20,
        rating: 4.5,
        numReviews: 0,
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    // Initial Reviews
    const reviews = [
      {
        _id: '507f1f77bcf86cd799439031',
        name: 'Regular Customer',
        rating: 5,
        comment: 'These are the best headphones I have ever owned! The noise cancellation is unreal.',
        user: '507f1f77bcf86cd799439012',
        product: '507f1f77bcf86cd799439021',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439032',
        name: 'Regular Customer',
        rating: 4,
        comment: 'Amazing watch. Battery life lasts around 5 days with continuous tracking.',
        user: '507f1f77bcf86cd799439012',
        product: '507f1f77bcf86cd799439022',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '507f1f77bcf86cd799439033',
        name: 'Shop Admin',
        rating: 5,
        comment: 'Very solid canvas material and the leather detailing is high quality.',
        user: '507f1f77bcf86cd799439011',
        product: '507f1f77bcf86cd799439026',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    if (db.isMongo()) {
      // Clear Mongo Collections
      await User.deleteMany({});
      await Product.deleteMany({});
      await Order.deleteMany({});
      await Review.deleteMany({});

      // Insert Mongo Data
      await User.insertMany(users);
      await Product.insertMany(products);
      await Review.insertMany(reviews);

      console.log('MongoDB Seeded successfully!');
      await mongoose.connection.close();
    } else {
      // Seed JSON file collections
      const fallbackDir = path.join(__dirname, '../data_fallback');
      
      fs.writeFileSync(path.join(fallbackDir, 'users.json'), JSON.stringify(users, null, 2));
      fs.writeFileSync(path.join(fallbackDir, 'products.json'), JSON.stringify(products, null, 2));
      fs.writeFileSync(path.join(fallbackDir, 'reviews.json'), JSON.stringify(reviews, null, 2));
      fs.writeFileSync(path.join(fallbackDir, 'orders.json'), JSON.stringify([], null, 2));
      
      console.log('JSON Database files seeded successfully in data_fallback/ folder!');
    }

    console.log('Seeding completed successfully!');
  } catch (err) {
    console.error('Error during seeding:', err);
  }
};

// If run directly from CLI
if (require.main === module) {
  seedData().then(() => process.exit(0));
}

module.exports = seedData;
