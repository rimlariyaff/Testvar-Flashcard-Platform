import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import './Login.css'; 

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/login', { email, password });
      localStorage.setItem('token', response.data.token);
      setError('Login successful');
      navigate('/home');
    } catch (error) {
      setError(error.response.data.message || 'Login failed');
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={handleLogin} className="login-form">
        <h2 className="login-title">Login</h2>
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
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="form-input"
            placeholder="Enter your password"
            required
          />
          {error && <p style={{color: 'red'}}>{error}</p>} {/* Display error message */}
        </div>
        <button type="submit" className="login-button">Login</button>
      </form>
      <p className="login-footer">
        <Link to="/forgot-password" className="register-link">Forgot Password?</Link>
      </p>
      <p className="login-footer">
        Don't have an account? <Link to="/register" className="register-link">Register</Link>
      </p>
    </div>
  );
}

export default Login;
