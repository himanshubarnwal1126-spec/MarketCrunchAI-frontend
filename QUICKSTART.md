# Quick Start Guide

## Step 1: Start the Frontend

```bash
cd /Users/himanshubarnawal/Desktop/"Stock Analysis"/stock-analysis
npm start
```

The React app will open at `http://localhost:3000`

## Step 2: Set Up the Backend

Make sure your backend API is running on `http://localhost:8080` and has an endpoint:

**GET `/dashboard`**

Should return JSON in this format:
```json
[
  {
    "name": "Apple Inc.",
    "symbol": "AAPL"
  },
  {
    "name": "Microsoft Corporation",
    "symbol": "MSFT"
  },
  {
    "name": "Google LLC",
    "symbol": "GOOGL"
  },
  ...
]
```

## Step 3: Test the Application

1. Open `http://localhost:3000` in your browser
2. You should see the home page with:
   - Navigation header (Stock Analyst logo and links)
   - Hero section with title, description, and features
   - "View Dashboard" button

3. Click "View Dashboard" to navigate to `/dashboard`
4. If the backend is running, you'll see a list of companies
5. Click on any company to view its details at `/company/{symbol}`
6. Use Previous/Next buttons to navigate through pages

## File Structure Summary

```
stock-analysis/
├── src/
│   ├── pages/
│   │   ├── Home.js                  # Home page
│   │   ├── Dashboard.js             # Dashboard with pagination
│   │   └── CompanyDetail.js         # Company details
│   ├── components/
│   │   └── Header.js                # Header navigation
│   ├── styles/
│   │   ├── Header.css
│   │   ├── Home.css
│   │   ├── Dashboard.css
│   │   └── CompanyDetail.css
│   ├── App.js                       # Main app with routes
│   └── App.css                      # Global styles
├── public/
├── package.json
└── README_SETUP.md                  # Full documentation
```

## Key Features Implemented

✅ **Home Page**
- Beautiful gradient background
- Feature cards with icons
- Dashboard button
- Responsive design

✅ **Dashboard Page**
- Fetches from localhost:8080/dashboard
- Pagination (25 items per page)
- Client-side data caching
- Clickable company items
- Next/Previous navigation

✅ **Company Detail Page**
- Displays company symbol
- Back button for navigation
- Clean layout

✅ **Navigation**
- React Router v6
- Smooth page transitions
- Working pagination URLs (/dashboard/:page)

## Important Notes

1. **Backend API Required**: The dashboard will show an error if the backend isn't running. Make sure your API is available at `http://localhost:8080/dashboard`

2. **Data Format**: The backend should return an array of objects with `name` and `symbol` properties

3. **Pagination**: All data is fetched once and stored in the frontend. Pagination is handled client-side (25 items per page)

4. **Styling**: Uses gradient design with purple/violet colors. All styles are in the `src/styles/` folder

## Troubleshooting

### "Error: Failed to fetch dashboard data"
- Check if backend API is running on localhost:8080
- Verify the endpoint is `/dashboard`
- Check browser console for CORS errors (may need to enable CORS in backend)

### App doesn't start
```bash
# Clear npm cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm start
```

### Port 3000 already in use
The app will prompt you to use a different port. Press 'Y' to continue.

Enjoy using your Stock Market Analyst app! 🚀
