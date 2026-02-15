import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import CompanyDetail from './pages/CompanyDetail';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/:page" element={<Dashboard />} />
        <Route path="/company/:symbol" element={<CompanyDetail />} />
      </Routes>
    </Router>
  );
}

export default App;
