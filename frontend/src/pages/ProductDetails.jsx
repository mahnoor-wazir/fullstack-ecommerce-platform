import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { FiShoppingCart, FiHeart, FiStar, FiChevronLeft } from 'react-icons/fi';
import { FaStar, FaRegStar, FaStarHalfAlt } from 'react-icons/fa';
import { cartAddItem } from '../redux/cartSlice';
import Loader from '../components/Loader';
import { toast } from 'react-toastify';

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isInWishlist, setIsInWishlist] = useState(false);

  // Review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  const { userInfo } = useSelector((state) => state.auth);
  const fallbackImage = 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=900&auto=format&fit=crop';

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`http://localhost:5000/api/products/${id}`);
      setProduct(data);
      setActiveImage(data.images?.[0] || fallbackImage);
      setLoading(false);

      // Check wishlist
      const wishlist = JSON.parse(localStorage.getItem('wishlistItems')) || [];
      setIsInWishlist(wishlist.some(item => item._id === data._id));
    } catch (err) {
      console.error('Error fetching product detail:', err);
      setError('Product details could not be loaded.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const handleAddToCart = () => {
    if (product.stock === 0) return;
    dispatch(cartAddItem({
      product: product._id,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || fallbackImage,
      stock: product.stock,
      quantity: quantity
    }));
    toast.success(`${product.name} (${quantity}) added to Cart!`);
  };

  const toggleWishlist = () => {
    let wishlist = JSON.parse(localStorage.getItem('wishlistItems')) || [];
    const exists = wishlist.some(item => item._id === product._id);

    if (exists) {
      wishlist = wishlist.filter(item => item._id !== product._id);
      setIsInWishlist(false);
      toast.info('Removed from Wishlist');
    } else {
      wishlist.push(product);
      setIsInWishlist(true);
      toast.success('Added to Wishlist!');
    }
    localStorage.setItem('wishlistItems', JSON.stringify(wishlist));
    window.dispatchEvent(new Event('storage'));
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error('Please enter a comment.');
      return;
    }
    if (!userInfo) {
      toast.error('Please sign in to leave a review.');
      return;
    }

    try {
      setSubmitLoading(true);
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      };

      await axios.post(
        `http://localhost:5000/api/products/${id}/reviews`,
        { rating, comment },
        config
      );

      toast.success('Review submitted successfully!');
      setComment('');
      setRating(5);
      // Reload product details to show the new review
      fetchProductDetails();
    } catch (err) {
      console.error('Review submit error:', err);
      toast.error(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const renderStars = (ratingVal) => {
    const stars = [];
    const floorRating = Math.floor(ratingVal);
    const hasHalf = ratingVal - floorRating >= 0.3;

    for (let i = 1; i <= 5; i++) {
      if (i <= floorRating) {
        stars.push(<FaStar key={i} />);
      } else if (i === floorRating + 1 && hasHalf) {
        stars.push(<FaStarHalfAlt key={i} />);
      } else {
        stars.push(<FaRegStar key={i} style={{ color: 'var(--text-light)' }} />);
      }
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '40px' }}>
        <Loader type="skeleton-detail" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ marginTop: '40px' }}>
        <div className="card" style={{ padding: '24px', backgroundColor: 'var(--error-light)', color: 'var(--error)', textAlign: 'center' }}>
          <h3>Error</h3>
          <p>{error || 'Product not found'}</p>
          <Link to="/products" className="btn btn-primary" style={{ marginTop: '16px', display: 'inline-flex' }}>
            <FiChevronLeft /> Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.stock === 0;

  return (
    <div className="container" style={{ marginTop: '32px' }}>
      {/* Back button link */}
      <Link to="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '24px' }}>
        <FiChevronLeft /> Back to products
      </Link>

      <div className="detail-layout">
        {/* Gallery Section */}
        <div className="detail-gallery">
          <div className="gallery-main-container">
            <img
              src={activeImage || fallbackImage}
              alt={product.name}
              onError={(event) => {
                event.currentTarget.src = fallbackImage;
              }}
            />
          </div>
          {product.images && product.images.length > 1 && (
            <div className="gallery-thumbs">
              {product.images.map((img, index) => (
                <div
                  key={index}
                  onClick={() => setActiveImage(img)}
                  className={`gallery-thumb-item ${activeImage === img ? 'active' : ''}`}
                >
                  <img
                    src={img}
                    alt={`${product.name} thumb ${index + 1}`}
                    onError={(event) => {
                      event.currentTarget.src = fallbackImage;
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info Column */}
        <div className="detail-info">
          <span className="detail-category">{product.category}</span>
          <h1 className="detail-title">{product.name}</h1>

          <div className="detail-rating-row">
            <span style={{ display: 'flex', gap: '2px' }}>{renderStars(product.rating)}</span>
            <span className="rating-number">{product.rating}</span>
            <span className="review-count">({product.numReviews} customer reviews)</span>
          </div>

          <div className="detail-price-row">
            <span className="detail-price">${product.price.toFixed(2)}</span>
            {product.originalPrice > product.price && (
              <span className="detail-old-price">${product.originalPrice.toFixed(2)}</span>
            )}
          </div>

          <p className="detail-description">{product.description}</p>

          {/* Stock Status Badge */}
          {isOutOfStock ? (
            <div className="stock-status out-of-stock">● Out of Stock</div>
          ) : product.stock <= 5 ? (
            <div className="stock-status low-stock">● Only {product.stock} left in stock - order soon</div>
          ) : (
            <div className="stock-status in-stock">● In Stock</div>
          )}

          {/* Action Row */}
          {!isOutOfStock && (
            <div className="detail-actions-row">
              <div className="quantity-control">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span>{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="btn btn-primary"
                style={{ flexGrow: 1, padding: '12px' }}
              >
                <FiShoppingCart /> Add to Cart
              </button>

              <button
                onClick={toggleWishlist}
                className={`btn btn-secondary ${isInWishlist ? 'active' : ''}`}
                style={{ color: isInWishlist ? 'var(--error)' : 'inherit', padding: '12px' }}
                aria-label="Toggle Wishlist"
              >
                <FiHeart style={{ fill: isInWishlist ? 'currentColor' : 'none' }} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <section className="reviews-section">
        <h2 className="section-title">Customer Reviews</h2>
        <p className="section-subtitle">Read what other shoppers think about this product</p>

        <div className="reviews-grid">
          {/* Leave a review Form */}
          <div className="review-form-card">
            <h3>Write a Customer Review</h3>
            {userInfo ? (
              <form onSubmit={handleReviewSubmit} style={{ marginTop: '16px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="rating-select">Rating</label>
                  <select
                    id="rating-select"
                    className="form-control"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                  >
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Very Good</option>
                    <option value="3">3 - Average</option>
                    <option value="2">2 - Fair</option>
                    <option value="1">1 - Poor</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="comment-text">Comment</label>
                  <textarea
                    id="comment-text"
                    className="form-control"
                    rows="4"
                    placeholder="Describe your experience with this product..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={submitLoading}
                  className="btn btn-primary btn-block"
                  style={{ marginTop: '8px' }}
                >
                  {submitLoading ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            ) : (
              <div style={{ marginTop: '16px', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                Please <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign In</Link> to leave a product review.
              </div>
            )}
          </div>

          {/* List of reviews */}
          <div>
            <h3>Reviews Summary</h3>
            <div className="review-list" style={{ marginTop: '16px' }}>
              {product.reviews && product.reviews.length === 0 ? (
                <div className="card" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No reviews yet for this product. Be the first to review!
                </div>
              ) : (
                product.reviews && product.reviews.map((rev) => (
                  <div key={rev._id} className="review-item">
                    <div className="review-header">
                      <span className="review-user-name">{rev.name}</span>
                      <span className="review-date">
                        {new Date(rev.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="review-stars" style={{ marginBottom: '8px' }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <FiStar
                          key={i}
                          style={{
                            fill: i < rev.rating ? 'currentColor' : 'none',
                            color: i < rev.rating ? 'var(--warning)' : 'var(--text-light)'
                          }}
                        />
                      ))}
                    </div>
                    <p className="review-comment">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductDetails;
