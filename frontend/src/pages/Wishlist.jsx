import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiTrash2 } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import { toast } from 'react-toastify';

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);

  const loadWishlist = () => {
    const items = JSON.parse(localStorage.getItem('wishlistItems')) || [];
    setWishlistItems(items);
  };

  useEffect(() => {
    loadWishlist();
    window.addEventListener('storage', loadWishlist);
    return () => window.removeEventListener('storage', loadWishlist);
  }, []);

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear your wishlist?')) {
      localStorage.removeItem('wishlistItems');
      setWishlistItems([]);
      window.dispatchEvent(new Event('storage'));
      toast.info('Wishlist cleared successfully.');
    }
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="container" style={{ marginTop: '64px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '64px', maxWidth: '600px', margin: '0 auto' }}>
          <FiHeart style={{ fontSize: '4rem', color: 'var(--text-light)', marginBottom: '16px' }} />
          <h2>Your Wishlist is Empty</h2>
          <p style={{ color: 'var(--text-muted)', margin: '8px 0 24px' }}>Save items you love in your wishlist to buy them later!</p>
          <Link to="/products" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '24px' }}>
        <div>
          <h2 className="section-title">My Wishlist</h2>
          <p className="section-subtitle" style={{ marginBottom: 0 }}>All your bookmarked items in one place</p>
        </div>
        <button
          onClick={handleClearAll}
          className="btn btn-secondary"
          style={{ color: 'var(--error)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
        >
          <FiTrash2 /> Clear All
        </button>
      </div>

      <div className="products-grid">
        {wishlistItems.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default Wishlist;
