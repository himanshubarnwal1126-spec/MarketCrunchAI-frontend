import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import '../styles/Dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const params = useParams();
  const currentPage = parseInt(params.page || 1);
  
  const [companies, setCompanies] = useState([]);
  const [allData, setAllData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const ITEMS_PER_PAGE = 25;

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const response = await fetch('http://localhost:8080/dashboard');
        
        if (!response.ok) {
          throw new Error('Failed to fetch dashboard data');
        }
        
        const data = await response.json();
        
        // Extract companies array from response (handles both array and object with companies property)
        const companiesData = Array.isArray(data) ? data : data.companies || [];
        
        // Store all data in state for pagination
        setAllData(companiesData);
        
        // Calculate pagination
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const paginatedData = companiesData.slice(startIndex, endIndex);
        
        setCompanies(paginatedData);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [currentPage]);

  const handleCompanyClick = (symbol) => {
    navigate(`/company/${symbol}`);
  };

  const totalPages = Math.ceil(allData.length / ITEMS_PER_PAGE);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      navigate(`/dashboard/${currentPage + 1}`);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      navigate(`/dashboard/${currentPage - 1}`);
    }
  };

  if (loading && companies.length === 0) {
    return (
      <div className="dashboard-page">
        <Header />
        <div className="dashboard-content">
          <p className="loading">Loading companies...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <Header />
        <div className="dashboard-content">
          <p className="error">Error: {error}</p>
          <p className="error-hint">Make sure the backend API is running on localhost:8080</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <Header />
      
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h2>Companies Dashboard</h2>
          <p className="page-info">Page {currentPage} of {totalPages}</p>
        </div>

        {companies.length > 0 ? (
          <>
            <div className="companies-list">
              {companies.map((company, index) => (
                <div 
                  key={index}
                  className="company-item"
                  onClick={() => handleCompanyClick(company.symbol)}
                >
                  <div className="company-info">
                    <h3>{company.name}</h3>
                    <div className="company-meta">
                      <span className="symbol">{company.symbol}</span>
                      {company.sector && <span className="sector">{company.sector}</span>}
                    </div>
                    {company.market_cap && (
                      <p className="market-cap">Market Cap: {company.market_cap}</p>
                    )}
                    {company.pe_ratio && (
                      <p className="pe-ratio">P/E Ratio: {company.pe_ratio}</p>
                    )}
                  </div>
                  <div className="company-arrow">→</div>
                </div>
              ))}
            </div>

            <div className="pagination">
              <button 
                className="pagination-btn prev"
                onClick={handlePrevPage}
                disabled={currentPage === 1}
              >
                ← Previous
              </button>
              
              <span className="page-counter">
                {(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, allData.length)} of {allData.length}
              </span>
              
              <button 
                className="pagination-btn next"
                onClick={handleNextPage}
                disabled={currentPage >= totalPages}
              >
                Next →
              </button>
            </div>
          </>
        ) : (
          <p className="no-data">No companies found</p>
        )}
      </div>
    </div>
  );
}
