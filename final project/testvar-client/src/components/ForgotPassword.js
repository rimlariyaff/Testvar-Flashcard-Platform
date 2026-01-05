import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { resetPassword } from '../services/api';
import './Login.css'; 

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handlePasswordReset = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }

    try {
        const result = await resetPassword(email, newPassword,confirmPassword);
        setMessage(result.message || 'Password reset successful.');
       
        navigate('/login');
    } catch (error) {
        console.log(error); 
        setMessage(error.response?.data.message || 'Failed to reset password. Please try again.');
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={handlePasswordReset} className="login-form">
        <h2 className="login-title">Reset Password</h2>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="form-input"
            placeholder="Enter your email"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="newPassword">New Password</label>
          <input
            type="password"
            id="newPassword"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="form-input"
            placeholder="Enter new password"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm Password</label>
          <input
            type="password"
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="form-input"
            placeholder="Confirm new password"
            required
          />
        </div>
        <button type="submit" className="login-button">Reset Password</button>
      </form>
      {message && <p className="message" style={{color: 'red'}}>{message}</p>}
    </div>
  );
}

export default ForgotPassword;
