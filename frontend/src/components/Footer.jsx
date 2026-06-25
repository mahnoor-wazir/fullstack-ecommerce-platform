import React from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingBag } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <Link to="/" className="navbar-brand" style={{ marginBottom: '16px' }}>
              <FiShoppingBag /> E-STORE
            </Link>
            <p>Your one-stop destination for high-quality electronics, minimalist fashion, premium accessories, and handcrafted home decor.</p>
          </div>
          <div className="footer-col">
            <h3>Quick Links</h3>
            <div className="footer-links">
              <Link to="/">Home Catalog</Link>
              <Link to="/products">Browse All</Link>
              <Link to="/cart">My Cart</Link>
              <Link to="/wishlist">Wishlist</Link>
            </div>
          </div>
          <div className="footer-col">
            <h3>Categories</h3>
            <div className="footer-links">
              <Link to="/products?category=Electronics">Electronics</Link>
              <Link to="/products?category=Fashion">Fashion</Link>
              <Link to="/products?category=Accessories">Accessories</Link>
              <Link to="/products?category=Home%20Decor">Home Decor</Link>
            </div>
          </div>
          <div className="footer-col">
            <h3>Customer Service</h3>
            <div className="footer-links">
              <Link to="/profile">My Account</Link>
              <Link to="/orders">Order Tracking</Link>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Support: support@estore.com</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} E-STORE. All rights reserved.</p>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
