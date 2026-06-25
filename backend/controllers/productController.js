const db = require('../models/dbHelper');
const storage = require('../config/db');

// @desc    Fetch all products with filters
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const { keyword, category, minPrice, maxPrice, sortBy } = req.query;

    let filter = {};

    if (keyword) {
      filter.name = { $regex: keyword, $options: 'i' };
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    let products = await db.Product.find(filter);

    if (products.length === 0 && storage.isMongo()) {
      const fallbackProducts = storage.getJsonCollection('products');
      products = await fallbackProducts.find(filter);
    }

    // Filter by price locally to keep dbHelper simple
    if (minPrice) {
      products = products.filter(p => p.price >= parseFloat(minPrice));
    }
    if (maxPrice) {
      products = products.filter(p => p.price <= parseFloat(maxPrice));
    }

    // Sorting
    if (sortBy === 'price-low') {
      products.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      products.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      products.sort((a, b) => b.rating - a.rating);
    } else {
      // Newest by default
      products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    res.json(products);
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res, next) => {
  try {
    let product = await db.Product.findById(req.params.id);

    if (!product && storage.isMongo()) {
      const fallbackProducts = storage.getJsonCollection('products');
      product = await fallbackProducts.findById(req.params.id);
    }

    if (product) {
      let reviews = await db.Review.find({ product: req.params.id });
      if (reviews.length === 0 && storage.isMongo()) {
        const fallbackReviews = storage.getJsonCollection('reviews');
        reviews = await fallbackReviews.find({ product: req.params.id });
      }
      reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      res.json({ ...product, reviews });
    } else {
      res.status(404);
      return next(new Error('Product not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a product (Admin)
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res, next) => {
  try {
    const { name, price, originalPrice, description, category, images, stock } = req.body;

    const product = await db.Product.create({
      name: name || 'Sample Product',
      price: price || 0,
      originalPrice: originalPrice || price || 0,
      description: description || 'Sample Description',
      category: category || 'General',
      images: images || ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'],
      stock: stock || 0,
      rating: 0,
      numReviews: 0,
      featured: false
    });

    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product (Admin)
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res, next) => {
  try {
    const { name, price, originalPrice, description, category, images, stock, featured } = req.body;

    const product = await db.Product.findById(req.params.id);

    if (product) {
      const updatedProduct = await db.Product.findByIdAndUpdate(req.params.id, {
        name: name !== undefined ? name : product.name,
        price: price !== undefined ? price : product.price,
        originalPrice: originalPrice !== undefined ? originalPrice : product.originalPrice,
        description: description !== undefined ? description : product.description,
        category: category !== undefined ? category : product.category,
        images: images !== undefined ? images : product.images,
        stock: stock !== undefined ? stock : product.stock,
        featured: featured !== undefined ? featured : product.featured
      });

      res.json(updatedProduct);
    } else {
      res.status(404);
      return next(new Error('Product not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product (Admin)
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res, next) => {
  try {
    const product = await db.Product.findById(req.params.id);

    if (product) {
      await db.Product.findByIdAndDelete(req.params.id);
      res.json({ message: 'Product removed' });
    } else {
      res.status(404);
      return next(new Error('Product not found'));
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
