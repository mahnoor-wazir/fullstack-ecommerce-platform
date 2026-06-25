import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { authRequest, authSuccess, authFail } from '../redux/authSlice';
import { toast } from 'react-toastify';
import Loader from '../components/Loader';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { userInfo, loading, error } = useSelector((state) => state.auth);

  // Parse redirect query parameter
  const redirect = new URLSearchParams(location.search).get('redirect') || '/';

  useEffect(() => {
    // If user is already logged in, redirect them
    if (userInfo) {
      navigate(redirect);
    }
  }, [userInfo, navigate, redirect]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter all credentials.');
      return;
    }

    try {
      dispatch(authRequest());

      const config = {
        headers: {
          'Content-Type': 'application/json'
        }
      };

      const { data } = await axios.post(
        'http://localhost:5000/api/auth/login',
        { email, password },
        config
      );

      dispatch(authSuccess(data));
      toast.success(`Welcome back, ${data.name}!`);
    } catch (err) {
      console.error('Login error:', err);
      const errMsg = err.response?.data?.message || 'Invalid email or password.';
      dispatch(authFail(errMsg));
      toast.error(errMsg);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2>Welcome Back</h2>
          <p>Sign in to access your orders, cart, and wishlist</p>
        </div>

        {error && (
          <div className="card" style={{
            padding: '12px 16px',
            backgroundColor: 'var(--error-light)',
            color: 'var(--error)',
            borderColor: 'rgba(239, 68, 68, 0.2)',
            marginBottom: '20px',
            fontSize: '0.9rem',
            fontWeight: 500
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email-input">Email Address</label>
            <input
              id="email-input"
              type="email"
              placeholder="name@example.com"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label className="form-label" htmlFor="password-input">Password</label>
            <input
              id="password-input"
              type="password"
              placeholder="••••••••"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-block"
            style={{ padding: '12px' }}
          >
            {loading ? <Loader /> : 'Sign In'}
          </button>
        </form>

        <div className="form-footer">
          New Customer?{' '}
          <Link to={`/register?redirect=${encodeURIComponent(redirect)}`}>
            Create an Account
          </Link>
        </div>
        
        {/* Helper Credentials Box */}
        <div className="card" style={{
          marginTop: '24px',
          padding: '12px',
          backgroundColor: 'var(--primary-light)',
          border: 'none',
          fontSize: '0.8rem'
        }}>
          <p style={{ fontWeight: 600, color: 'var(--primary)', marginBottom: '4px' }}>Demo Credentials:</p>
          <p>🧑 <strong>Customer:</strong> user@store.com / user123</p>
          <p>🔑 <strong>Admin:</strong> admin@store.com / admin123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
