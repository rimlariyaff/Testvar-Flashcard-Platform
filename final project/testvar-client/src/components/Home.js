import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css'; 

function Home({ children }) {
  return (
    <div className="home-container">
      {/* Navbar with links for navigation */}
      <nav className="navbar">
        <ul className="nav-list">
          <li>
            <Link to="/create" className="nav-link">Create</Link>
          </li>
          <li>
            <Link to="/study" className="nav-link">Study</Link>
          </li>
          <li>
            <Link to="/" className="nav-link logout-link">Log Out</Link>
          </li>
        </ul>
      </nav>

      {/* Main content section */}
      <div className="content">
        {children ? children : <h1 className="home-title">Welcome to the Flashcard System</h1>}
      </div>
    </div>
  );
}

export default Home;
