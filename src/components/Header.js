import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Header.css';

export default function Header() {
  const navigate = useNavigate();

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo" onClick={() => navigate('/')}>
          <span className="logo-icon">📈</span>
          <span className="logo-text">Stock Analyst</span>
        </div>
        
        <nav className="nav">
          <button className="nav-link" onClick={() => navigate('/')}>Home</button>
          <button className="nav-link" onClick={() => navigate('/dashboard')}>Dashboard</button>
        </nav>
      </div>
    </header>
  );
}
