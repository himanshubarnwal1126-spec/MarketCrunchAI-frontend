import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import Header from '../components/Header';
import '../styles/CompanyDetail.css';

export default function CompanyDetail() {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const [stockData, setStockData] = useState(null);
  const [companyInfo, setCompanyInfo] = useState(null);
  const [technicalData, setTechnicalData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cache utility functions
  const getCacheKey = (type, symbol) => `cache_${type}_${symbol}`;
  const CACHE_EXPIRY_MS = 24 * 60 * 60 * 1000; // 1 day in milliseconds

  const getFromCache = (key) => {
    try {
      const cached = localStorage.getItem(key);
      if (!cached) return null;
      
      const { data, timestamp } = JSON.parse(cached);
      const age = Date.now() - timestamp;
      
      // Return data if not expired
      if (age < CACHE_EXPIRY_MS) {
        console.log(`Cache hit for ${key} (age: ${(age / 1000 / 60).toFixed(1)} minutes)`);
        return data;
      }
      
      // Clear expired cache
      localStorage.removeItem(key);
      return null;
    } catch (err) {
      console.error('Cache retrieval error:', err);
      return null;
    }
  };

  const saveToCache = (key, data) => {
    try {
      localStorage.setItem(key, JSON.stringify({
        data,
        timestamp: Date.now()
      }));
      console.log(`Cached ${key}`);
    } catch (err) {
      console.error('Cache save error:', err);
    }
  };

  useEffect(() => {
    const fetchCompanyStockData = async () => {
      try {
        // Check cache for stock data
        const stockCacheKey = getCacheKey('stock', symbol);
        let stockDataRes = getFromCache(stockCacheKey);
        
        if (!stockDataRes) {
          // Fetch stock data from company-specific endpoint
          const stockResponse = await fetch(`http://localhost:8080/company/${symbol}`);
          
          if (!stockResponse.ok) {
            throw new Error('Failed to fetch stock data');
          }
          
          stockDataRes = await stockResponse.json();
          saveToCache(stockCacheKey, stockDataRes);
        }
        
        setStockData(stockDataRes);
        
        // Calculate technical indicators
        calculateTechnicalData(stockDataRes);
        
        // Check cache for company info
        const companyCacheKey = getCacheKey('company', symbol);
        let company = getFromCache(companyCacheKey);
        
        if (!company) {
          // Fetch company info from dashboard for fundamentals
          const dashboardResponse = await fetch('http://localhost:8080/dashboard');
          const dashboardData = await dashboardResponse.json();
          const companiesArray = Array.isArray(dashboardData) ? dashboardData : dashboardData.companies || [];
          company = companiesArray.find(c => c.symbol === symbol);
          
          if (company) {
            saveToCache(companyCacheKey, company);
          }
        }
        
        if (company) {
          setCompanyInfo(company);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyStockData();
  }, [symbol]);

  const calculateTechnicalData = (data) => {
    if (!data.intervals || data.intervals.length === 0) return;

    const intervals = data.intervals;
    
    // Calculate various technical indicators
    const closes = intervals.map(i => i.close);
    const highs = intervals.map(i => i.high);
    const lows = intervals.map(i => i.low);
    const volumes = intervals.map(i => i.volume);
    const averages = intervals.map(i => i.average);
    
    // Basic statistics
    const maxHigh = Math.max(...highs);
    const minLow = Math.min(...lows);
    const currentPrice = closes[closes.length - 1];
    const previousPrice = closes[0];
    const priceChange = currentPrice - previousPrice;
    const priceChangePercent = ((priceChange / previousPrice) * 100).toFixed(2);
    
    // Volume statistics
    const totalVolume = volumes.reduce((a, b) => a + b, 0);
    const avgVolume = (totalVolume / volumes.length).toFixed(0);
    
    // Moving averages
    const calculateMA = (data, period) => {
      return data.reduce((acc, _, idx) => {
        if (idx < period - 1) return acc;
        const slice = data.slice(idx - period + 1, idx + 1);
        const avg = slice.reduce((a, b) => a + b) / period;
        acc.push(avg);
        return acc;
      }, []);
    };
    
    const ma5 = calculateMA(closes, 5);
    const ma20 = calculateMA(closes, 20);
    
    // Support and Resistance
    const support = minLow;
    const resistance = maxHigh;
    
    // RSI calculation (simplified)
    const calculateRSI = (data, period = 14) => {
      if (data.length < period + 1) return 50;
      
      let gains = 0;
      let losses = 0;
      
      for (let i = 1; i < Math.min(period + 1, data.length); i++) {
        const change = data[i] - data[i - 1];
        if (change > 0) gains += change;
        else losses += Math.abs(change);
      }
      
      const avgGain = gains / period;
      const avgLoss = losses / period;
      const rs = avgGain / (avgLoss || 1);
      const rsi = 100 - (100 / (1 + rs));
      return rsi.toFixed(2);
    };
    
    const rsi = calculateRSI(closes);
    
    setTechnicalData({
      currentPrice: currentPrice.toFixed(2),
      openPrice: intervals[0].open.toFixed(2),
      highPrice: maxHigh.toFixed(2),
      lowPrice: minLow.toFixed(2),
      priceChange: priceChange.toFixed(2),
      priceChangePercent,
      totalVolume: (totalVolume / 1000000).toFixed(2) + 'M',
      avgVolume: (avgVolume / 1000000).toFixed(2) + 'M',
      support: support.toFixed(2),
      resistance: resistance.toFixed(2),
      rsi,
      ma5: ma5[ma5.length - 1]?.toFixed(2),
      ma20: ma20[ma20.length - 1]?.toFixed(2),
      intervals: data.intervals
    });
  };

  const formatChartData = () => {
    if (!technicalData || !technicalData.intervals) return [];
    
    return technicalData.intervals.map((interval, idx) => ({
      time: new Date(interval.timestamp).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      }),
      close: parseFloat(interval.close),
      high: parseFloat(interval.high),
      low: parseFloat(interval.low),
      open: parseFloat(interval.open),
      volume: parseFloat((interval.volume / 1000000).toFixed(2)),
      average: parseFloat(interval.average)
    }));
  };

  if (loading) {
    return (
      <div className="company-detail-page">
        <Header />
        <div className="detail-content">
          <p className="loading">Loading stock data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="company-detail-page">
        <Header />
        <div className="detail-content">
          <button className="back-btn" onClick={() => navigate(-1)}>
            ← Back
          </button>
          <p className="error">Error: {error}</p>
          <p className="error-hint">Make sure the backend API is running at localhost:8080</p>
        </div>
      </div>
    );
  }

  const chartData = formatChartData();

  return (
    <div className="company-detail-page">
      <Header />
      
      <div className="detail-content">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>

        {stockData && technicalData && (
          <div className="stock-detail">
            {/* Company Header */}
            <div className="company-header">
              <div className="company-title">
                <h1>{stockData.company_name || symbol}</h1>
                <span className="symbol-badge">{symbol}</span>
              </div>
              
              {companyInfo && (
                <div className="company-meta-info">
                  {companyInfo.sector && <span className="sector-badge">{companyInfo.sector}</span>}
                  {companyInfo.market_cap && <span className="market-cap-badge">{companyInfo.market_cap}</span>}
                </div>
              )}
            </div>

            {/* Price Summary */}
            <div className="price-summary">
              <div className="price-box">
                <span className="label">Current Price</span>
                <p className="price">₹{technicalData.currentPrice}</p>
              </div>
              
              <div className={`price-change ${parseFloat(technicalData.priceChange) >= 0 ? 'positive' : 'negative'}`}>
                <span className="label">24h Change</span>
                <p className="change">
                  {parseFloat(technicalData.priceChange) >= 0 ? '+' : ''}{technicalData.priceChange} 
                  <span className="percent"> ({technicalData.priceChangePercent}%)</span>
                </p>
              </div>

              <div className="price-box">
                <span className="label">Day High</span>
                <p className="price">₹{technicalData.highPrice}</p>
              </div>

              <div className="price-box">
                <span className="label">Day Low</span>
                <p className="price">₹{technicalData.lowPrice}</p>
              </div>

              <div className="price-box">
                <span className="label">Open Price</span>
                <p className="price">₹{technicalData.openPrice}</p>
              </div>
            </div>

            {/* Charts */}
            <div className="charts-section">
              <h3>Price Chart (30-min intervals)</h3>
              
              {/* Area Chart for Price Movement */}
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#667eea" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#667eea" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="time" 
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis />
                    <Tooltip 
                      formatter={(value) => `₹${value.toFixed(2)}`}
                      labelFormatter={(label) => `Time: ${label}`}
                      contentStyle={{ backgroundColor: '#f8f9fa', border: '1px solid #667eea' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="close" 
                      stroke="#667eea" 
                      fillOpacity={1} 
                      fill="url(#colorClose)" 
                      name="Close Price"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Volume Chart */}
              <h3 style={{ marginTop: '2rem' }}>Trading Volume</h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="time" 
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis />
                    <Tooltip 
                      formatter={(value) => `${value.toFixed(2)}M`}
                      labelFormatter={(label) => `Time: ${label}`}
                      contentStyle={{ backgroundColor: '#f8f9fa', border: '1px solid #764ba2' }}
                    />
                    <Bar dataKey="volume" fill="#764ba2" name="Volume (Millions)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Technical Analysis */}
            <div className="technical-section">
              <h2>Technical Analysis</h2>
              
              <div className="tech-grid">
                <div className="tech-card">
                  <h4>Price Indicators</h4>
                  <div className="tech-item">
                    <span className="label">Support Level</span>
                    <span className="value">₹{technicalData.support}</span>
                  </div>
                  <div className="tech-item">
                    <span className="label">Resistance Level</span>
                    <span className="value">₹{technicalData.resistance}</span>
                  </div>
                  <div className="tech-item">
                    <span className="label">Price Range</span>
                    <span className="value">₹{technicalData.lowPrice} - ₹{technicalData.highPrice}</span>
                  </div>
                </div>

                <div className="tech-card">
                  <h4>Moving Averages</h4>
                  <div className="tech-item">
                    <span className="label">MA 5 (5 intervals)</span>
                    <span className="value">₹{technicalData.ma5 || 'N/A'}</span>
                  </div>
                  <div className="tech-item">
                    <span className="label">MA 20 (20 intervals)</span>
                    <span className="value">₹{technicalData.ma20 || 'N/A'}</span>
                  </div>
                </div>

                <div className="tech-card">
                  <h4>Momentum</h4>
                  <div className="tech-item">
                    <span className="label">RSI (14)</span>
                    <span className={`value ${parseFloat(technicalData.rsi) > 70 ? 'overbought' : parseFloat(technicalData.rsi) < 30 ? 'oversold' : ''}`}>
                      {technicalData.rsi}
                      <span className="rsi-status">
                        {parseFloat(technicalData.rsi) > 70 ? ' (Overbought)' : parseFloat(technicalData.rsi) < 30 ? ' (Oversold)' : ' (Neutral)'}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="tech-card">
                  <h4>Volume Analysis</h4>
                  <div className="tech-item">
                    <span className="label">Total Volume</span>
                    <span className="value">{technicalData.totalVolume}</span>
                  </div>
                  <div className="tech-item">
                    <span className="label">Avg Volume</span>
                    <span className="value">{technicalData.avgVolume}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Fundamental Data */}
            {companyInfo && (
              <div className="fundamental-section">
                <h2>Fundamental Information</h2>
                
                <div className="fundamental-grid">
                  <div className="fundamental-card">
                    <h4>Company Details</h4>
                    <div className="fundamental-item">
                      <span className="label">Company Name</span>
                      <span className="value">{companyInfo.name}</span>
                    </div>
                    <div className="fundamental-item">
                      <span className="label">Stock Symbol</span>
                      <span className="value">{companyInfo.symbol}</span>
                    </div>
                    <div className="fundamental-item">
                      <span className="label">Sector</span>
                      <span className="value">{companyInfo.sector}</span>
                    </div>
                  </div>

                  <div className="fundamental-card">
                    <h4>Market Data</h4>
                    <div className="fundamental-item">
                      <span className="label">Market Cap</span>
                      <span className="value">{companyInfo.market_cap}</span>
                    </div>
                    {companyInfo.pe_ratio !== undefined && (
                      <div className="fundamental-item">
                        <span className="label">P/E Ratio</span>
                        <span className={`value ${companyInfo.pe_ratio < 15 ? 'undervalued' : companyInfo.pe_ratio > 25 ? 'overvalued' : ''}`}>
                          {companyInfo.pe_ratio.toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Data Table */}
            <div className="data-table-section">
              <h2>Detailed Interval Data</h2>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Open</th>
                      <th>High</th>
                      <th>Low</th>
                      <th>Close</th>
                      <th>Average</th>
                      <th>Volume</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chartData.map((row, idx) => (
                      <tr key={idx}>
                        <td>{row.time}</td>
                        <td>₹{row.open.toFixed(2)}</td>
                        <td>₹{row.high.toFixed(2)}</td>
                        <td>₹{row.low.toFixed(2)}</td>
                        <td className={row.close >= row.open ? 'positive' : 'negative'}>
                          ₹{row.close.toFixed(2)}
                        </td>
                        <td>₹{row.average.toFixed(2)}</td>
                        <td>{row.volume.toFixed(2)}M</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
