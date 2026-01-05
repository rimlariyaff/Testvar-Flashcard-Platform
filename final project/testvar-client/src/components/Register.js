import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(''); 
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return; // Prevent form submission
    }

    try {
      const response = await axios.post('http://localhost:5000/api/register', {name, email, password });
      setError(response.data.message);
      navigate('/login');
    } catch (error) {
      setError(error.response.data.message || 'Registration failed');
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={handleRegister} className="login-form">
        <h2 className="login-title">Register</h2>
        <div className="form-group">
          <label htmlFor="name">Name</label>
          <input
            style={{width: '100%', fontSize: '16px'}}
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="form-input"
            placeholder="Enter your name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            style={{width: '100%', fontSize: '16px'}}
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
          <label htmlFor="password">Password</label>
          <input
            style={{width: '100%', fontSize: '14px'}}
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="form-input"
            placeholder="Enter your password"
            required
          />
          {error && <p style={{color: 'red'}}>{error}</p>} 
        </div>
        <button type="submit" className="login-button">Register</button>
      </form>
      <p className="login-footer">
        Already have an account? <Link to="/login" className="register-link">Login</Link>
      </p>
    </div>
  );
}

export default Register;
