import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import { authUpdateProfile } from '../redux/authSlice';
import { FiUser, FiShoppingBag, FiSettings, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';

const Profile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
    } else {
      setName(userInfo.name);
      setEmail(userInfo.email);
    }
  }, [userInfo, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password && password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      };

      const { data } = await axios.put(
        'http://localhost:5000/api/auth/profile',
        { name, email, password },
        config
      );

      dispatch(authUpdateProfile(data));
      setLoading(false);
      setPassword('');
      setConfirmPassword('');
      toast.success('Profile details updated successfully!');
    } catch (err) {
      console.error('Update profile error:', err);
      toast.error(err.response?.data?.message || 'Failed to update profile.');
      setLoading(false);
    }
  };

  const getInitials = (userName) => {
    if (!userName) return 'U';
    return userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="container" style={{ marginTop: '40px' }}>
      <h2 className="section-title">My Account</h2>
      <p className="section-subtitle">Manage your personal settings and profile information</p>

      <div className="profile-layout">
        {/* Sidebar Nav */}
        <aside className="profile-sidebar">
          <div className="profile-card-header">
            <div className="profile-big-avatar">{getInitials(name)}</div>
            <h3 style={{ fontWeight: 600, fontSize: '1.15rem' }}>{name}</h3>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{email}</span>
          </div>

          <div className="profile-menu">
            <div className="profile-menu-item active">
              <FiUser /> Profile Settings
            </div>
            <div className="profile-menu-item" onClick={() => navigate('/orders')}>
              <FiShoppingBag /> Order History
            </div>
            {userInfo?.isAdmin && (
              <div className="profile-menu-item" onClick={() => navigate('/admin/dashboard')}>
                <FiSettings /> Admin Panel
              </div>
            )}
          </div>
        </aside>

        {/* Edit Form */}
        <div className="card" style={{ padding: '32px' }}>
          <h3 style={{ marginBottom: '24px' }}>Edit Personal Profile</h3>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profile-email">Email Address</label>
              <input
                id="profile-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profile-password">New Password (leave blank to keep current)</label>
              <input
                id="profile-password"
                type="password"
                placeholder="••••••••"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '32px' }}>
              <label className="form-label" htmlFor="profile-confirm">Confirm New Password</label>
              <input
                id="profile-confirm"
                type="password"
                placeholder="••••••••"
                className="form-control"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ minWidth: '160px', padding: '12px' }}
            >
              {loading ? 'Saving...' : 'Save Profile Edits'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
