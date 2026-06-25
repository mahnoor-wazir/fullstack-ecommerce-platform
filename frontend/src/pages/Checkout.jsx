import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiMapPin, FiCreditCard, FiLock, FiChevronLeft, FiCheckCircle } from 'react-icons/fi';
import { cartClear } from '../redux/cartSlice';
import { toast } from 'react-toastify';

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);
  const { cartItems, shippingAddress } = useSelector((state) => state.cart);

  // Steps: 'address' | 'payment' | 'success'
  const [step, setStep] = useState('address');
  const [orderCreated, setOrderCreated] = useState(null);
  const [payLoading, setPayLoading] = useState(false);

  // Address form states
  const [address, setAddress] = useState(shippingAddress.address || '');
  const [city, setCity] = useState(shippingAddress.city || '');
  const [postalCode, setPostalCode] = useState(shippingAddress.postalCode || '');
  const [country, setCountry] = useState(shippingAddress.country || '');

  // Card Simulator states
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardHolder, setCardHolder] = useState(userInfo ? userInfo.name : 'CARDHOLDER NAME');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('***');

  useEffect(() => {
    // Redirect if not logged in
    if (!userInfo) {
      navigate('/login?redirect=checkout');
    }
    // Redirect if cart is empty and not on success screen
    if (cartItems.length === 0 && step !== 'success') {
      navigate('/cart');
    }
  }, [userInfo, cartItems, step, navigate]);

  // Math totals
  const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shippingPrice = itemsPrice > 50 ? 0 : 10.0;
  const taxPrice = itemsPrice * 0.08;
  const totalPrice = itemsPrice + shippingPrice + taxPrice;

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (!address || !city || !postalCode || !country) {
      toast.error('Please enter all shipping details.');
      return;
    }
    // Save address details in redux
    dispatch({
      type: 'cart/cartSaveShippingAddress',
      payload: { address, city, postalCode, country }
    });
    setStep('payment');
  };

  const handlePlaceOrder = async () => {
    try {
      setPayLoading(true);
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      };

      // 1. Create order on backend
      const orderPayload = {
        orderItems: cartItems,
        shippingAddress: { address, city, postalCode, country },
        paymentMethod: 'Card Simulator',
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice
      };

      const { data: createdOrder } = await axios.post(
        'http://localhost:5000/api/orders',
        orderPayload,
        config
      );

      // 2. Perform Payment simulation call
      await axios.put(
        `http://localhost:5000/api/orders/${createdOrder._id}/pay`,
        { status: 'COMPLETED' },
        config
      );

      setOrderCreated(createdOrder);
      dispatch(cartClear());
      setStep('success');
      toast.success('Payment completed! Order placed successfully.');
    } catch (err) {
      console.error('Checkout error:', err);
      toast.error(err.response?.data?.message || 'Failed to place order.');
    } finally {
      setPayLoading(false);
    }
  };

  return (
    <div className="container" style={{ marginTop: '40px', maxWidth: '800px' }}>
      {/* Checkout Progress Nav */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '32px', marginBottom: '40px' }}>
        <span style={{
          fontWeight: 600,
          color: step === 'address' ? 'var(--primary)' : 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <FiMapPin /> 1. Shipping Address
        </span>
        <span style={{ color: 'var(--border)' }}>➔</span>
        <span style={{
          fontWeight: 600,
          color: step === 'payment' ? 'var(--primary)' : 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <FiCreditCard /> 2. Payment details
        </span>
        <span style={{ color: 'var(--border)' }}>➔</span>
        <span style={{
          fontWeight: 600,
          color: step === 'success' ? 'var(--success)' : 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <FiCheckCircle /> 3. Complete
        </span>
      </div>

      {step === 'address' && (
        <div className="card" style={{ padding: '32px' }}>
          <h3 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiMapPin style={{ color: 'var(--primary)' }} /> Shipping Address
          </h3>
          <form onSubmit={handleAddressSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="ship-address">Street Address</label>
              <input
                id="ship-address"
                type="text"
                className="form-control"
                placeholder="123 Main St, Apt 4B"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="ship-city">City</label>
                <input
                  id="ship-city"
                  type="text"
                  className="form-control"
                  placeholder="New York"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ship-postal">Postal Code</label>
                <input
                  id="ship-postal"
                  type="text"
                  className="form-control"
                  placeholder="10001"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ship-country">Country</label>
                <input
                  id="ship-country"
                  type="text"
                  className="form-control"
                  placeholder="United States"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px' }}>
              <Link to="/cart" className="btn btn-secondary">
                <FiChevronLeft /> Back to Cart
              </Link>
              <button type="submit" className="btn btn-primary">
                Continue to Payment
              </button>
            </div>
          </form>
        </div>
      )}

      {step === 'payment' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '32px' }}>
          {/* Card Simulator Details */}
          <div>
            {/* Card Graphic */}
            <div className="card-simulator-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div className="card-chip"></div>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, italic: 'true' }}>VISA</span>
              </div>
              <div className="card-number">{cardNumber}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <span style={{ fontSize: '0.65rem', display: 'block', opacity: 0.8 }}>CARD HOLDER</span>
                  <div className="card-holder">{cardHolder}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.65rem', display: 'block', opacity: 0.8 }}>EXPIRES</span>
                  <div style={{ fontWeight: 600 }}>{cardExpiry}</div>
                </div>
              </div>
            </div>

            {/* Test Card Numbers Notification */}
            <div className="card" style={{ padding: '24px', backgroundColor: 'var(--primary-light)', border: 'none', marginBottom: '24px' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 500 }}>
                💡 <strong>Simulation Mode Active:</strong> You can edit the inputs to test, or use the pre-filled values. No real transactions will occur.
              </p>
            </div>

            {/* Edit Card Fields Form */}
            <div className="form-group">
              <label className="form-label" htmlFor="card-number-input">Card Number</label>
              <input
                id="card-number-input"
                type="text"
                className="form-control"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="card-expiry-input">Expiration Date</label>
                <input
                  id="card-expiry-input"
                  type="text"
                  className="form-control"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="card-cvv-input">CVV</label>
                <input
                  id="card-cvv-input"
                  type="password"
                  className="form-control"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Pricing Summary Side column */}
          <div className="card" style={{ padding: '24px', height: 'fit-content' }}>
            <h3 style={{ marginBottom: '16px' }}>Order Billing</h3>
            <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '16px' }}>
              <div className="summary-row" style={{ fontSize: '0.9rem', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Items Subtotal</span>
                <span>${itemsPrice.toFixed(2)}</span>
              </div>
              <div className="summary-row" style={{ fontSize: '0.9rem', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Shipping</span>
                <span>{shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}</span>
              </div>
              <div className="summary-row" style={{ fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Estimated Tax</span>
                <span>${taxPrice.toFixed(2)}</span>
              </div>
            </div>
            
            <div className="summary-row" style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '24px' }}>
              <span>Total Price</span>
              <span style={{ color: 'var(--primary)' }}>${totalPrice.toFixed(2)}</span>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={payLoading}
              className="btn btn-primary btn-block"
              style={{ padding: '12px', display: 'flex', gap: '8px' }}
            >
              <FiLock /> {payLoading ? 'Authorizing...' : `Pay $${totalPrice.toFixed(2)}`}
            </button>

            <button
              onClick={() => setStep('address')}
              className="btn btn-secondary btn-block"
              style={{ marginTop: '12px' }}
            >
              Back to Shipping
            </button>
          </div>
        </div>
      )}

      {step === 'success' && (
        <div className="card" style={{ padding: '64px', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
          <FiCheckCircle style={{ fontSize: '5rem', color: 'var(--success)', marginBottom: '24px' }} />
          <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Thank You for Your Order!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
            Your payment was authorized successfully. Order ID: <strong>{orderCreated?._id}</strong>
          </p>
          <div className="card" style={{
            padding: '16px',
            backgroundColor: 'var(--success-light)',
            color: 'var(--success)',
            border: 'none',
            display: 'inline-block',
            fontWeight: 600,
            marginBottom: '32px'
          }}>
            Estimated Delivery: 3 - 5 Business Days
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
            <Link to="/orders" className="btn btn-primary">
              View Order History
            </Link>
            <Link to="/products" className="btn btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
