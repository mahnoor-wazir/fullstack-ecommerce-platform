import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { FiHeart, FiShoppingCart } from 'react-icons/fi';
import { FaStar, FaRegStar, FaStarHalfAlt } from 'react-icons/fa';
import { cartAddItem } from '../redux/cartSlice';
import { toast } from 'react-toastify';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const [isInWishlist, setIsInWishlist] = useState(false);
  const fallbackImage = 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=800&auto=format&fit=crop';
  const productImage = product.images?.[0] || fallbackImage;

  useEffect(() => {
    const wishlist = JSON.parse(localStorage.getItem('wishlistItems')) || [];
    setIsInWishlist(wishlist.some(item => item._id === product._id));
  }, [product._id]);

  const toggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    let wishlist = JSON.parse(localStorage.getItem('wishlistItems')) || [];
    const exists = wishlist.some(item => item._id === product._id);

    if (exists) {
      wishlist = wishlist.filter(item => item._id !== product._id);
      setIsInWishlist(false);
      toast.info(`${product.name} removed from Wishlist`);
    } else {
      wishlist.push(product);
      setIsInWishlist(true);
      toast.success(`${product.name} added to Wishlist!`);
    }
    localStorage.setItem('wishlistItems', JSON.stringify(wishlist));
    // Trigger storage event to sync other pages
    window.dispatchEvent(new Event('storage'));
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) {
      toast.error('This product is out of stock.');
      return;
    }
    dispatch(cartAddItem({
      product: product._id,
      name: product.name,
      price: product.price,
      image: productImage,
      stock: product.stock,
      quantity: 1
    }));
    toast.success(`${product.name} added to Cart!`);
  };

  // Render Star Icons
  const renderStars = (rating) => {
    const stars = [];
    const floorRating = Math.floor(rating);
    const hasHalf = rating - floorRating >= 0.3;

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

  const hasDiscount = product.originalPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="card product-card">
      <Link to={`/products/${product._id}`}>
        <div className="product-image-container">
          <img
            src={productImage}
            alt={product.name}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.src = fallbackImage;
            }}
          />
          
          {/* Tag labels */}
          {product.stock === 0 ? (
            <span className="product-tag out-of-stock">Out of Stock</span>
          ) : hasDiscount ? (
            <span className="product-tag sale">-{discountPercent}% OFF</span>
          ) : product.featured ? (
            <span className="product-tag featured">Featured</span>
          ) : null}

          {/* Wishlist Button */}
          <button
            onClick={toggleWishlist}
            className={`product-wishlist-btn ${isInWishlist ? 'active' : ''}`}
            aria-label="Toggle Wishlist"
          >
            <FiHeart style={{ fill: isInWishlist ? 'currentColor' : 'none' }} />
          </button>
        </div>

        <div className="product-card-body">
          <span className="product-card-category">{product.category}</span>
          <h3 className="product-card-title">{product.name}</h3>

          <div className="product-rating-row">
            {renderStars(product.rating)}
            <span className="rating-number">{product.rating}</span>
            <span className="review-count">({product.numReviews})</span>
          </div>

          <div className="product-card-footer">
            <div className="product-price-block">
              {hasDiscount && (
                <span className="product-old-price">${product.originalPrice.toFixed(2)}</span>
              )}
              <span className="product-price">${product.price.toFixed(2)}</span>
            </div>

            {product.stock > 0 && (
              <button
                onClick={handleAddToCart}
                className="btn btn-icon"
                style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderColor: 'transparent' }}
                aria-label="Add to Cart"
              >
                <FiShoppingCart />
              </button>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
