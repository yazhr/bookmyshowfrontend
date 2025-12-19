import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <h2>BookMyShow</h2>
        </Link>
        
        <div className="navbar-menu">
          <Link to="/" className="navbar-link">
            Movies
          </Link>
          
          {isAuthenticated ? (
            <>
              <Link to="/my-bookings" className="navbar-link">
                My Bookings
              </Link>
              <div className="navbar-user">
                <span>Hello, {user?.name}</span>
                <button onClick={handleLogout} className="btn btn-secondary">
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">
                <button className="btn btn-primary">Login</button>
              </Link>
              <Link to="/register" className="navbar-link">
                <button className="btn btn-secondary">Register</button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
