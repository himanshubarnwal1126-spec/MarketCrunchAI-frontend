# API Integration Guide

## Backend API Requirements

Your React application expects the following API endpoint from your backend:

### 📌 Endpoint: `/dashboard`

**Method**: `GET`

**URL**: `http://localhost:8080/dashboard`

**Expected Response Format**:
```json
{
    "companies": [
        {
            "symbol": "AAPL",
            "name": "Apple Inc.",
            "sector": "Technology",
            "market_cap": "$2.8T",
            "pe_ratio": 28.5
        },
        {
            "symbol": "MSFT",
            "name": "Microsoft Corporation",
            "sector": "Technology",
            "market_cap": "$2.5T",
            "pe_ratio": 32.1
        }
    ],
    "total_companies": 50
}
```

### Response Format Details

**Required Fields:**
- `symbol` (string): Stock ticker symbol (REQUIRED)
- `name` (string): Full name of the company (REQUIRED)

**Optional Fields:**
- `sector` (string): Industry/sector classification
- `market_cap` (string): Market capitalization
- `pe_ratio` (number): Price-to-Earnings ratio
- Any other fields will be safely ignored

**Response Structure:**
- Top-level object with `companies` array
- `total_companies` count is optional but helpful
- Each company object contains the above fields

### Example API Responses

#### Minimal Response (Required fields only)
```json
{
    "companies": [
        {"symbol": "AAPL", "name": "Apple Inc."},
        {"symbol": "MSFT", "name": "Microsoft Corporation"}
    ]
}
```

#### Full Response (With all data)
```json
{
    "companies": [
        {
            "symbol": "RELIANCE",
            "name": "Reliance Industries",
            "sector": "Energy",
            "market_cap": "₹18.5L Cr",
            "pe_ratio": 24.5
        },
        {
            "symbol": "TCS",
            "name": "Tata Consultancy Services",
            "sector": "IT",
            "market_cap": "₹14.2L Cr",
            "pe_ratio": 28.3
        }
    ],
    "total_companies": 50
}

## How the Frontend Uses This Data

### Data Flow

1. **Dashboard Page Load** (`/dashboard`)
   - Fetches data from `http://localhost:8080/dashboard`
   - Stores all companies in React state
   - Extracts and displays first 25 companies (page 1)

2. **Pagination** 
   - When user navigates to `/dashboard/:page`
   - Frontend calculates start/end index: `(page-1) * 25` to `page * 25`
   - Shows companies for that page without making new API call
   - All pagination is handled client-side

3. **Company Detail Page** (`/company/:symbol`)
   - User clicks on a company from the list
   - Navigates to `/company/{symbol}` 
   - Currently displays basic company info
   - Can be enhanced to fetch additional details

## Backend Implementation Examples

### Python (Flask/FastAPI)
```python
# Flask Example
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend requests

@app.route('/dashboard', methods=['GET'])
def get_dashboard():
    companies = [
        {"name": "Apple Inc.", "symbol": "AAPL"},
        {"name": "Microsoft Corporation", "symbol": "MSFT"},
        {"name": "Google LLC", "symbol": "GOOGL"},
        # ... add more companies
    ]
    return jsonify(companies)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8080)
```

### Node.js (Express)
```javascript
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());

app.get('/dashboard', (req, res) => {
  const companies = [
    { name: "Apple Inc.", symbol: "AAPL" },
    { name: "Microsoft Corporation", symbol: "MSFT" },
    { name: "Google LLC", symbol: "GOOGL" },
    // ... add more companies
  ];
  res.json(companies);
});

app.listen(8080, () => {
  console.log('Server running on http://localhost:8080');
});
```

## Important Notes

### 🔑 CORS (Cross-Origin Resource Sharing)
- The frontend runs on `http://localhost:3000`
- The backend runs on `http://localhost:8080`
- You **MUST enable CORS** in your backend to allow requests from the frontend

**Example CORS Header**:
```
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Methods: GET, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

### 📊 Data Quantity
- **Minimum**: At least 25 companies for first page
- **Recommended**: 100+ companies for better pagination testing
- **No limit**: Can have thousands of companies

### ✅ Error Handling
The frontend handles:
- Network errors (displays error message)
- Empty responses
- Missing backend (shows helpful error)
- CORS errors (check browser console)

## Testing Your API

### Using curl
```bash
curl http://localhost:8080/dashboard
```

### Using Postman
1. Create new GET request
2. URL: `http://localhost:8080/dashboard`
3. Send and verify JSON response

### Using Browser
1. Open `http://localhost:8080/dashboard` in browser
2. Should display JSON data
3. Check if it matches the expected format

## Debugging

### Frontend Console Errors
Open browser DevTools (F12) → Console tab to see errors:
- "Failed to fetch" = Backend not running
- "CORS error" = Backend doesn't allow cross-origin requests
- "Unexpected token" = Invalid JSON from backend

### Check Backend
```bash
# Test if backend is running
lsof -i :8080

# Check response format
curl -i http://localhost:8080/dashboard
```

## Future Enhancements

The frontend is designed to be extended with:

1. **Company Detail Endpoint**
   ```
   GET /company/{symbol}
   Response: { name, symbol, price, pe_ratio, market_cap, ... }
   ```

2. **Search Endpoint**
   ```
   GET /search?query=Apple
   Response: Filtered companies list
   ```

3. **Stock Price Endpoint**
   ```
   GET /stock/{symbol}
   Response: { symbol, price, change, change_percent, ... }
   ```

---

**Status**: Ready for backend integration ✅
