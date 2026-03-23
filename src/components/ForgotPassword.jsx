import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Mail, AlertCircle, CheckCircle } from 'lucide-react';
import { getUserByEmail } from '../utils/auth';
import '../styles/Auth.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // In a real app, this would send a reset email
    // For localStorage demo, we'll just show a message
    const user = getUserByEmail(email);
    
    if (user) {
      // Simulate sending reset email
      setTimeout(() => {
        setSuccess('Password reset link sent to ' + email);
        setEmail('');
      }, 1000);
    } else {
      // Don't reveal if email exists (security)
      setTimeout(() => {
        setSuccess('If an account exists, a reset link has been sent');
        setEmail('');
      }, 1000);
    }
    
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-icon">
            <Package size={40} color="white" />
          </div>
          <h1>Forgot Password</h1>
          <p className="auth-subtitle">Reset your password</p>
        </div>

        {error && (
          <div className="error-message">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="success-message">
            <CheckCircle size={18} />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>
              <Mail size={16} />
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              disabled={loading}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Remember your password? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}