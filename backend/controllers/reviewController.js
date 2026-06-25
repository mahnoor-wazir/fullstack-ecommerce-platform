const db = require('../models/dbHelper');

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
const createProductReview = async (req, res, next) => {
  const { rating, comment } = req.body;
  const productId = req.params.id;

  try {
    const product = await db.Product.findById(productId);

    if (!product) {
      res.status(404);
      return next(new Error('Product not found'));
    }

    // Check if user has already reviewed this product
    const reviews = await db.Review.find({ product: productId });
    const alreadyReviewed = reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      res.status(400);
      return next(new Error('Product already reviewed by this user'));
    }

    // Create review
    const review = await db.Review.create({
      name: req.user.name,
      rating: Number(rating),
      comment,
      user: req.user._id,
      product: productId
    });

    // Recalculate average rating
    const updatedReviews = await db.Review.find({ product: productId });
    const numReviews = updatedReviews.length;
    const avgRating =
      updatedReviews.reduce((acc, item) => item.rating + acc, 0) / numReviews;

    // Update product rating stats
    await db.Product.findByIdAndUpdate(productId, {
      rating: parseFloat(avgRating.toFixed(1)),
      numReviews: numReviews
    });

    res.status(201).json({ message: 'Review added successfully', review });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a product
// @route   GET /api/products/:id/reviews
// @access  Public
const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await db.Review.find({ product: req.params.id });
    // Sort reviews by newest first
    reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProductReview,
  getProductReviews
};
