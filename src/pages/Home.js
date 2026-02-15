import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import '../styles/Home.css';

export default function Home() {
  const navigate = useNavigate();

  const handleDashboardClick = () => {
    navigate('/dashboard');
  };

  return (
    <div className="home-page">
      <Header />
      
      <section className="hero-section">
        <div className="hero-content">
          <h1>Stock Market Analysis for Individual Traders</h1>
          <p>Empower your trading decisions with data-driven insights and comprehensive company analysis</p>
          
          <div className="hero-features">
            <div className="feature">
              <div className="feature-icon">📊</div>
              <h3>Real-time Data</h3>
              <p>Access up-to-date stock market information and company metrics</p>
            </div>
            
            <div className="feature">
              <div className="feature-icon">📈</div>
              <h3>Detailed Analysis</h3>
              <p>Get comprehensive insights for each stock with detailed company information</p>
            </div>
            
            <div className="feature">
              <div className="feature-icon">🎯</div>
              <h3>Easy Navigation</h3>
              <p>Browse through companies effortlessly with our intuitive dashboard</p>
            </div>
          </div>

          <button 
            className="dashboard-btn" 
            onClick={handleDashboardClick}
          >
            View Dashboard
          </button>
        </div>
      </section>

      <footer className="footer">
        <p>&copy; 2026 Stock Market Analyst. All rights reserved.</p>
      </footer>
    </div>
  );
}
