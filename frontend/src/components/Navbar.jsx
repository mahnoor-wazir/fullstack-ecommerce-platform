import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FiShoppingCart, FiHeart, FiUser, FiShoppingBag, FiLogOut, FiSettings } from 'react-icons/fi';
import { authLogout } from '../redux/authSlice';
import SearchBar from './SearchBar';
import { toast } from 'react-toastify';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const dropdownRef = useRef(null);

  const { userInfo } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);

  const cartItemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Read wishlist count from localStorage
  const updateWishlistCount = () => {
    const wishlist = JSON.parse(localStorage.getItem('wishlistItems')) || [];
    setWishlistCount(wishlist.length);
  };

  useEffect(() => {
    updateWishlistCount();
    // Listen to local storage changes to sync wishlist badge count
    window.addEventListener('storage', updateWishlistCount);
    return () => window.removeEventListener('storage', updateWishlistCount);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    dispatch(authLogout());
    toast.success('Logged out successfully.');
    navigate('/login');
  };

  // Get query keyword for search box placeholder sync
  const queryParams = new URLSearchParams(location.search);
  const keyword = queryParams.get('keyword') || '';

  // Get user initial for avatar
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  };

  return (
    <header className="navbar-header">
      <div className="container navbar-container">
        {/* Brand Logo */}
        <Link to="/" className="navbar-brand">
          <FiShoppingBag />
          <span>E-STORE</span>
        </Link>

        {/* Navigation Menu Links */}
        <nav className="navbar-menu">
          <NavLink to="/" className={({ isActive }) => `navbar-item ${isActive ? 'active' : ''}`} end>
            Home
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `navbar-item ${isActive ? 'active' : ''}`}>
            Shop
          </NavLink>
          <NavLink to="/wishlist" className={({ isActive }) => `navbar-item ${isActive ? 'active' : ''}`}>
            Wishlist
          </NavLink>
        </nav>

        {/* Dynamic Search Autocomplete */}
        <SearchBar initialKeyword={keyword} />

        {/* Right Actions */}
        <div className="navbar-actions">
          {/* Wishlist Link Icon */}
          <Link to="/wishlist" className="btn-icon cart-icon-wrapper" aria-label="Wishlist">
            <FiHeart />
            {wishlistCount > 0 && <span className="cart-badge" style={{ backgroundColor: 'var(--primary)' }}>{wishlistCount}</span>}
          </Link>

          {/* Cart Link Icon */}
          <Link to="/cart" className="btn-icon cart-icon-wrapper" aria-label="Shopping Cart">
            <FiShoppingCart />
            {cartItemsCount > 0 && <span className="cart-badge">{cartItemsCount}</span>}
          </Link>

          {/* User Profile / Login Dropdown */}
          {userInfo ? (
            <div ref={dropdownRef} className="user-menu-wrapper">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="user-avatar-trigger"
                aria-label="User Account Menu"
              >
                <div className="user-avatar">
                  {getInitials(userInfo.name)}
                </div>
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{userInfo.name.split(' ')[0]}</span>
              </button>

              {dropdownOpen && (
                <div className="user-dropdown">
                  <div className="dropdown-header">
                    <div className="dropdown-name">{userInfo.name}</div>
                    <div className="dropdown-email">{userInfo.email}</div>
                  </div>

                  {userInfo.isAdmin && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="dropdown-item"
                    >
                      <FiSettings /> Admin Dashboard
                    </Link>
                  )}

                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="dropdown-item"
                  >
                    <FiUser /> My Profile
                  </Link>

                  <Link
                    to="/orders"
                    onClick={() => setDropdownOpen(false)}
                    className="dropdown-item"
                  >
                    <FiShoppingBag /> Order History
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="dropdown-item btn-block divider"
                    style={{ textAlign: 'left' }}
                  >
                    <FiLogOut /> Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
