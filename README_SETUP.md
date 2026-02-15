# Stock Market Analyst - React App

A modern React application for stock market analysis and individual traders to explore companies and their stock data.

## Features

- **Home Page**: Beautiful landing page with hero section showcasing the app's features
- **Dashboard**: Browse through companies with pagination (25 companies per page)
- **Company Details**: View detailed information about each company
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Folder Structure

```
src/
├── pages/
│   ├── Home.js          # Landing page with hero section
│   ├── Dashboard.js     # Main dashboard with company list and pagination
│   └── CompanyDetail.js # Individual company detail page
├── components/
│   └── Header.js        # Navigation header used across all pages
├── styles/
│   ├── Header.css       # Header styles
│   ├── Home.css         # Home page styles
│   ├── Dashboard.css    # Dashboard and pagination styles
│   └── CompanyDetail.css # Company detail page styles
├── App.js               # Main app with routing
└── App.css              # Global styles
```

## Project Setup

### Prerequisites
- Node.js and npm installed

### Installation

1. Navigate to the project directory:
```bash
cd stock-analysis
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

### Frontend Development Server

Start the React development server:
```bash
npm start
```

The app will open at `http://localhost:3000`

### Backend API Setup

The app expects a backend API running on `http://localhost:8080/dashboard` that returns company data in the following format:

```json
[
  { "name": "Company Name", "symbol": "TICK" },
  { "name": "Another Company", "symbol": "ANOT" },
  ...
]
```

Make sure your backend API is running on port 8080 before accessing the dashboard.

## How to Use

1. **Home Page**: Start at the landing page with information about the platform
2. **View Dashboard**: Click "View Dashboard" button to see all companies
3. **Browse Companies**: The dashboard shows 25 companies per page
4. **Navigate Pages**: Use Previous/Next buttons to navigate through companies
5. **View Details**: Click on any company to see its detailed information
6. **Return to Dashboard**: Use the back button to return to the dashboard

## Routing

- `/` - Home/Landing page
- `/dashboard` - Dashboard (default shows page 1)
- `/dashboard/:page` - Dashboard with specific page number
- `/company/:symbol` - Individual company detail page

## Pages Overview

### Home Page
- Beautiful gradient background with animations
- Feature highlights (Real-time Data, Detailed Analysis, Easy Navigation)
- Call-to-action button to access the dashboard
- Navigation header

### Dashboard Page
- Fetches company data from the backend API
- Displays 25 companies per page
- Each company is clickable and leads to detail page
- Pagination controls (Previous/Next)
- Shows current page info and total company count
- Responsive grid layout

### Company Detail Page
- Displays detailed company information
- Shows stock symbol prominently
- Back button to return to dashboard
- Clean, readable layout for company metrics

## Styling

The app uses a modern gradient color scheme:
- Primary Gradient: Purple (#667eea) to Violet (#764ba2)
- Clean, minimalist UI design
- Smooth animations and transitions
- Mobile-responsive layout

## Build for Production

To create an optimized production build:
```bash
npm run build
```

This creates a `build` folder with optimized production files.

## Technologies Used

- **React 18** - UI library
- **React Router v6** - Client-side routing
- **CSS3** - Styling with modern features
- **Fetch API** - Backend communication

## Notes

- The app stores all fetched company data in state for efficient pagination
- Each page request is cached in the frontend to avoid redundant API calls
- Pagination is client-side based on the data returned from the backend
- The company detail page can be enhanced to fetch additional details from the backend

## Future Enhancements

- Add search and filter functionality
- Implement real stock price charts
- Add comparison tools for multiple companies
- Cache optimization for better performance
- User authentication and favorites list
- API integration for real financial data
