import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiTrash2, FiShoppingBag, FiChevronRight, FiCheck } from 'react-icons/fi';
import { cartAddItem, cartRemoveItem } from '../redux/cartSlice';
import { toast } from 'react-toastify';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cartItems } = useSelector((state) => state.cart);

  // Coupon promo code states
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState('');

  // Math calculations
  const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shippingPrice = itemsPrice === 0 ? 0 : itemsPrice > 50 ? 0 : 10.0;
  const taxPrice = itemsPrice * 0.08; // 8% tax

  // Calculate discount
  let finalDiscount = 0;
  if (discountPercent > 0) {
    finalDiscount = itemsPrice * (discountPercent / 100);
  } else if (discountAmount > 0) {
    finalDiscount = Math.min(itemsPrice, discountAmount);
  }

  const totalPrice = itemsPrice - finalDiscount + shippingPrice + taxPrice;

  const handleQtyChange = (item, newQty) => {
    dispatch(cartAddItem({
      ...item,
      quantity: newQty
    }));
  };

  const handleRemove = (productId, productName) => {
    dispatch(cartRemoveItem(productId));
    toast.info(`${productName} removed from Cart`);
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();

    if (code === 'SUMMER10') {
      setDiscountPercent(10);
      setDiscountAmount(0);
      setAppliedCoupon('SUMMER10 (10% Off)');
      setCouponCode('');
      toast.success('Promo code SUMMER10 applied! 10% discount added.');
    } else if (code === 'WELCOME5') {
      setDiscountAmount(5);
      setDiscountPercent(0);
      setAppliedCoupon('WELCOME5 ($5 Off)');
      setCouponCode('');
      toast.success('Promo code WELCOME5 applied! $5.00 discount added.');
    } else {
      toast.error('Invalid promo code.');
    }
  };

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ marginTop: '64px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '64px', maxWidth: '600px', margin: '0 auto' }}>
          <FiShoppingBag style={{ fontSize: '4rem', color: 'var(--text-light)', marginBottom: '16px' }} />
          <h2>Your Cart is Empty</h2>
          <p style={{ color: 'var(--text-muted)', margin: '8px 0 24px' }}>Looks like you haven't added anything to your cart yet.</p>
          <Link to="/products" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '40px' }}>
      <h2 className="section-title">Shopping Cart</h2>
      <p className="section-subtitle">Review items and adjust quantities before payment</p>

      <div className="cart-layout">
        {/* Cart Items List */}
        <div className="cart-items-list">
          {cartItems.map((item) => (
            <div key={item.product} className="cart-item-row">
              <img src={item.image} alt={item.name} className="cart-item-img" />
              
              <div className="cart-item-info">
                <h3 className="cart-item-name">
                  <Link to={`/products/${item.product}`}>{item.name}</Link>
                </h3>
                <span className="cart-item-price">${item.price.toFixed(2)}</span>
              </div>

              {/* Quantity Selector */}
              <div className="quantity-control" style={{ marginRight: '16px' }}>
                <button
                  onClick={() => handleQtyChange(item, Math.max(1, item.quantity - 1))}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span>{item.quantity}</span>
                <button
                  onClick={() => handleQtyChange(item, Math.min(item.stock, item.quantity + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              {/* Total Item cost */}
              <span className="cart-item-price" style={{ width: '90px', textAlign: 'right', fontWeight: 600 }}>
                ${(item.price * item.quantity).toFixed(2)}
              </span>

              {/* Delete button */}
              <button
                onClick={() => handleRemove(item.product, item.name)}
                className="btn-icon"
                style={{ color: 'var(--error)', backgroundColor: 'var(--error-light)', borderColor: 'transparent' }}
                aria-label="Delete item"
              >
                <FiTrash2 />
              </button>
            </div>
          ))}
        </div>

        {/* Cart Summary Card */}
        <div className="cart-summary-card">
          <h3>Order Summary</h3>
          <div style={{ marginTop: '24px' }}>
            <div className="summary-row">
              <span style={{ color: 'var(--text-muted)' }}>Items Subtotal</span>
              <span style={{ fontWeight: 600 }}>${itemsPrice.toFixed(2)}</span>
            </div>

            {finalDiscount > 0 && (
              <div className="summary-row" style={{ color: 'var(--success)' }}>
                <span>Discount {appliedCoupon && `(${appliedCoupon})`}</span>
                <span>-${finalDiscount.toFixed(2)}</span>
              </div>
            )}

            <div className="summary-row">
              <span style={{ color: 'var(--text-muted)' }}>Shipping</span>
              <span style={{ fontWeight: 600 }}>
                {shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}
              </span>
            </div>

            <div className="summary-row">
              <span style={{ color: 'var(--text-muted)' }}>Estimated Tax (8%)</span>
              <span style={{ fontWeight: 600 }}>${taxPrice.toFixed(2)}</span>
            </div>

            <div className="summary-row total">
              <span>Order Total</span>
              <span style={{ color: 'var(--primary)' }}>${totalPrice.toFixed(2)}</span>
            </div>
          </div>

          {/* Coupon Code Section */}
          <form onSubmit={handleApplyCoupon} className="coupon-section">
            <input
              type="text"
              placeholder="Promo code (e.g. SUMMER10)"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
            />
            <button type="submit" className="btn btn-secondary" style={{ padding: '8px 12px' }}>
              Apply
            </button>
          </form>

          {appliedCoupon && (
            <p style={{ fontSize: '0.8rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '-8px', marginBottom: '16px' }}>
              <FiCheck /> Promo code applied successfully!
            </p>
          )}

          <button
            onClick={handleCheckout}
            className="btn btn-primary btn-block"
            style={{ padding: '12px' }}
          >
            Checkout <FiChevronRight />
          </button>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center', marginTop: '16px' }}>
            Shipping cost calculated based on location. Orders above $50.00 qualify for free express delivery.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Cart;
