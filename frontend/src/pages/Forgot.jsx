import React, { useState } from 'react';
import './Forgot.css';
import { Link, useNavigate } from 'react-router-dom';

function Forgot() {
  const [email, setEmail] = useState('');
  const [recoverySuccess, setRecoverySuccess] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setRecoverySuccess(false);

    try {
      const response = await fetch('http://localhost:8000/api/accounts/forgot-password/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.email?.[0] || errorData.message || 'Failed to send recovery email');
      }

      setRecoverySuccess(true);

      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-container">
      <div className="forgot-wrapper">
        {/* Header with navigation */}
        <div className="forgot-header">
          <div className="forgot-nav">
            <button
              className="nav-btn"
              onClick={() => navigate('/login')}
            >
              ← Back to Login
            </button>
          </div>
        </div>

        {/* Main content */}
        <div className="forgot-content">
          {/* Left side - Illustration */}
          <div className="forgot-illustration">
            <img
              src="https://api.builder.io/api/v1/image/assets/TEMP/ddcff3bfdeda7fc80218a1aa7f6e37197b1333de?width=1658"
              alt="Students studying illustration"
              className="illustration-img"
            />
          </div>

          {/* Right side - Form */}
          <div className="forgot-form-wrapper">
            {recoverySuccess && (
              <div className="success-message">
                Recovery email sent! Check your inbox for password reset instructions. Redirecting to login...
              </div>
            )}

            {error && (
              <div className="error-message">
                Error: {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="forgot-form">
              <div className="form-header">
                <p className="form-subtitle">Password Recovery</p>
                <h2 className="form-title">Recover Your Account</h2>
              </div>

              <p className="form-description">
                Enter your email address and we'll send you a link to reset your password.
              </p>

              {/* Email */}
              <div className="form-group">
                <label htmlFor="email" className="form-label">Recovery Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your Email Address"
                  className="form-input"
                  required
                />
              </div>

              {/* Submit Button */}
              <div className="form-submit">
                <button
                  type="submit"
                  className="submit-btn"
                  disabled={loading}
                >
                  {loading ? 'Sending...' : 'Send Recovery Email'}
                </button>
              </div>

              <p className="form-footer">
                <Link to="/login" className="footer-link">Back to Login</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Forgot;
