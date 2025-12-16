import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Gamepad2, LogOut, User, Shield } from 'lucide-react';
import '../../styles/navbar.css';

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-content">
          <div className="navbar-left">
            <Link to="/" className="navbar-logo-link">
              <Gamepad2 className="navbar-logo-icon" />
              <span className="navbar-logo-text">GameHub</span>
            </Link>
            
            <div className="navbar-nav">
              <Link to="/" className="navbar-link">
                Home
              </Link>
              <Link to="/games" className="navbar-link">
                Games
              </Link>
              <Link to="/posts" className="navbar-link">
                Posts
              </Link>
            </div>
          </div>

          <div className="navbar-right">
            {isAuthenticated ? (
              <>
                {user?.role === 'admin' && (
                  <Link to="/admin" className="navbar-btn navbar-btn-admin">
                    <Shield className="navbar-btn-icon" />
                    Admin
                  </Link>
                )}
                
                <Link to="/profile" className="navbar-btn navbar-btn-profile">
                  <User className="navbar-btn-icon" />
                  Profile
                </Link>
                
                <button
                  onClick={handleLogout}
                  className="navbar-btn navbar-btn-logout"
                >
                  <LogOut className="navbar-btn-icon" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="navbar-btn navbar-btn-login">
                  Login
                </Link>
                <Link to="/register" className="navbar-btn navbar-btn-register">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};