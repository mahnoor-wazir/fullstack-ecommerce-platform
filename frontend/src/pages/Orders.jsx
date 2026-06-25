import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { FiShoppingBag, FiTruck, FiMapPin, FiCalendar, FiBox, FiCheckCircle } from 'react-icons/fi';
import Loader from '../components/Loader';

const Orders = () => {
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
      return;
    }

    const fetchMyOrders = async () => {
      try {
        setLoading(true);
        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`
          }
        };

        const { data } = await axios.get('http://localhost:5000/api/orders/myorders', config);
        setOrders(data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching my orders:', err);
        setError('Could not retrieve order history.');
        setLoading(false);
      }
    };

    fetchMyOrders();
  }, [userInfo, navigate]);

  const getInitials = (userName) => {
    if (!userName) return 'U';
    return userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Determine timeline step active classes
  const getTimelineStatus = (status, currentStep) => {
    const steps = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    const currentIdx = steps.indexOf(status);
    const stepIdx = steps.indexOf(currentStep);

    if (currentIdx > stepIdx) return 'completed';
    if (currentIdx === stepIdx) return 'active';
    return '';
  };

  return (
    <div className="container" style={{ marginTop: '40px' }}>
      <h2 className="section-title">Order History</h2>
      <p className="section-subtitle">Track your shipped packages and view purchase receipts</p>

      <div className="profile-layout">
        {/* Sidebar Nav */}
        <aside className="profile-sidebar">
          <div className="profile-card-header">
            <div className="profile-big-avatar">{getInitials(userInfo?.name)}</div>
            <h3 style={{ fontWeight: 600, fontSize: '1.15rem' }}>{userInfo?.name}</h3>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{userInfo?.email}</span>
          </div>

          <div className="profile-menu">
            <div className="profile-menu-item" onClick={() => navigate('/profile')}>
              <FiUser /> Profile Settings
            </div>
            <div className="profile-menu-item active">
              <FiShoppingBag /> Order History
            </div>
            {userInfo?.isAdmin && (
              <div className="profile-menu-item" onClick={() => navigate('/admin/dashboard')}>
                <FiSettings /> Admin Panel
              </div>
            )}
          </div>
        </aside>

        {/* Orders Listing Column */}
        <div>
          {loading ? (
            <Loader />
          ) : error ? (
            <div className="card" style={{ padding: '24px', backgroundColor: 'var(--error-light)', color: 'var(--error)' }}>
              {error}
            </div>
          ) : orders.length === 0 ? (
            <div className="card" style={{ padding: '64px', textAlign: 'center' }}>
              <FiBox style={{ fontSize: '4rem', color: 'var(--text-light)', marginBottom: '16px' }} />
              <h3>No Orders Placed Yet</h3>
              <p style={{ color: 'var(--text-muted)', margin: '8px 0 24px' }}>Go fill up your cart and place an order to see it here.</p>
              <button onClick={() => navigate('/products')} className="btn btn-primary">
                Browse Shop Catalog
              </button>
            </div>
          ) : (
            <div className="orders-list-wrapper">
              {orders.map((order) => (
                <div key={order._id} className="order-history-card">
                  {/* Header Meta details */}
                  <div className="order-history-header">
                    <div className="order-header-meta">
                      <div className="meta-block">
                        <span className="meta-label">Order Placed</span>
                        <span className="meta-val">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="meta-block">
                        <span className="meta-label">Total Amount</span>
                        <span className="meta-val" style={{ color: 'var(--primary)' }}>
                          ${order.totalPrice.toFixed(2)}
                        </span>
                      </div>
                      <div className="meta-block">
                        <span className="meta-label">Ship To</span>
                        <span className="meta-val">{order.shippingAddress.city}, {order.shippingAddress.country}</span>
                      </div>
                    </div>
                    <div className="meta-block" style={{ textAlign: 'right' }}>
                      <span className="meta-label">Order ID</span>
                      <span className="meta-val" style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{order._id}</span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="order-history-body">
                    {/* Item lines */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {order.orderItems.map((item) => (
                        <div key={item.product} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '4px' }}
                          />
                          <div style={{ flexGrow: 1 }}>
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{item.name}</h4>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              Quantity: {item.quantity} @ ${item.price.toFixed(2)} each
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Delivery Status Tracking Timeline */}
                    <div className="order-timeline">
                      <div className="timeline-progress-bar"></div>

                      <div className={`timeline-step ${getTimelineStatus(order.status, 'Pending')}`}>
                        <div className="timeline-dot">1</div>
                        <span className="timeline-label">Pending</span>
                      </div>

                      <div className={`timeline-step ${getTimelineStatus(order.status, 'Processing')}`}>
                        <div className="timeline-dot">2</div>
                        <span className="timeline-label">Processing</span>
                      </div>

                      <div className={`timeline-step ${getTimelineStatus(order.status, 'Shipped')}`}>
                        <div className="timeline-dot">3</div>
                        <span className="timeline-label">Shipped</span>
                      </div>

                      <div className={`timeline-step ${getTimelineStatus(order.status, 'Delivered')}`}>
                        <div className="timeline-dot">4</div>
                        <span className="timeline-label">Delivered</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Orders;
