import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { FiX, FiCheck, FiFileText, FiMapPin, FiCreditCard } from 'react-icons/fi';
import Loader from '../../components/Loader';
import { toast } from 'react-toastify';

const Orders = () => {
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal receipt view state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrdersList = async () => {
    try {
      setLoading(true);
      const config = {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      };

      const { data } = await axios.get('http://localhost:5000/api/orders', config);
      setOrders(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching admin orders:', err);
      toast.error('Failed to load orders list.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userInfo || !userInfo.isAdmin) {
      navigate('/');
      return;
    }
    fetchOrdersList();
  }, [userInfo, navigate]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      };

      await axios.put(
        `http://localhost:5000/api/orders/${orderId}/status`,
        { status: newStatus },
        config
      );

      toast.success(`Order status updated to ${newStatus}`);
      fetchOrdersList();
    } catch (err) {
      console.error('Error updating order status:', err);
      toast.error('Failed to update status.');
    }
  };

  const openReceiptModal = (order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  return (
    <div className="container" style={{ marginTop: '40px' }}>
      <div>
        <h2 className="section-title">Manage Customer Orders</h2>
        <p className="section-subtitle">Track payments, shipping status, and view individual invoice sheets</p>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="admin-table-card">
          <div className="table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date Placed</th>
                  <th>Total Cost</th>
                  <th>Payment State</th>
                  <th>Shipment Status</th>
                  <th style={{ textAlign: 'center' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                      No customer orders found.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order._id}>
                      <td style={{ fontFamily: 'monospace' }}>{order._id}</td>
                      <td>{order.userName || 'Regular Customer'}</td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td style={{ fontWeight: 600, color: 'var(--primary)' }}>${order.totalPrice.toFixed(2)}</td>
                      <td>
                        <span className={`status-badge ${order.isPaid ? 'delivered' : 'cancelled'}`}>
                          {order.isPaid ? 'Paid' : 'Unpaid'}
                        </span>
                      </td>
                      <td>
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          style={{
                            border: '1px solid var(--border)',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            fontSize: '0.85rem',
                            cursor: 'pointer',
                            fontWeight: 500
                          }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          onClick={() => openReceiptModal(order)}
                          className="btn btn-secondary"
                          style={{ padding: '8px 12px', fontSize: '0.85rem', display: 'inline-flex', gap: '4px' }}
                        >
                          <FiFileText /> Invoice
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* dialog Invoice modal overlay */}
      {isModalOpen && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>Customer Invoice Sheet</h3>
              <button onClick={() => setIsModalOpen(false)} className="btn-icon" style={{ border: 'none' }}>
                <FiX />
              </button>
            </div>

            <div style={{ padding: '8px 0' }}>
              {/* Order Info */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '16px' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ORDER ID</span>
                  <div style={{ fontFamily: 'monospace', fontWeight: 600 }}>{selectedOrder._id}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DATE PLACED</span>
                  <div style={{ fontWeight: 600 }}>{new Date(selectedOrder.createdAt).toLocaleString()}</div>
                </div>
              </div>

              {/* Shipping Address */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                <FiMapPin style={{ color: 'var(--primary)', fontSize: '1.25rem', marginTop: '4px' }} />
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Shipping Information</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    {selectedOrder.shippingAddress.address}<br />
                    {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.postalCode}<br />
                    {selectedOrder.shippingAddress.country}
                  </p>
                </div>
              </div>

              {/* Payment Status */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', borderBottom: '1px solid var(--border)', paddingBottom: '16px' }}>
                <FiCreditCard style={{ color: 'var(--secondary)', fontSize: '1.25rem', marginTop: '4px' }} />
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Payment Method</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    {selectedOrder.paymentMethod} (Simulation)<br />
                    Status:{' '}
                    <span style={{ fontWeight: 600, color: selectedOrder.isPaid ? 'var(--success)' : 'var(--error)' }}>
                      {selectedOrder.isPaid ? `PAID at ${new Date(selectedOrder.paidAt).toLocaleDateString()}` : 'UNPAID'}
                    </span>
                  </p>
                </div>
              </div>

              {/* Ordered Items list */}
              <h4 style={{ fontWeight: 600, marginBottom: '12px' }}>Purchase Summary</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '16px' }}>
                {selectedOrder.orderItems.map((item) => (
                  <div key={item.product} style={{ display: 'flex', justify: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{item.name}</div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {item.quantity} x ${item.price.toFixed(2)}
                      </span>
                    </div>
                    <span style={{ fontWeight: 600 }}>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Billing Math */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '220px', marginLeft: 'auto' }}>
                <div className="summary-row" style={{ fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Items Total</span>
                  <span>${selectedOrder.itemsPrice.toFixed(2)}</span>
                </div>
                <div className="summary-row" style={{ fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Shipping Cost</span>
                  <span>${selectedOrder.shippingPrice.toFixed(2)}</span>
                </div>
                <div className="summary-row" style={{ fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Tax (8%)</span>
                  <span>${selectedOrder.taxPrice.toFixed(2)}</span>
                </div>
                <div className="summary-row total" style={{ fontSize: '1.15rem' }}>
                  <span>Order Total</span>
                  <span style={{ color: 'var(--primary)' }}>${selectedOrder.totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button onClick={() => setIsModalOpen(false)} className="btn btn-primary">
                Close Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
