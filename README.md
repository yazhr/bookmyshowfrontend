# BookMyShow Frontend

React-based frontend for BookMyShow movie ticket booking application.

## Features

- User Authentication (Login/Register)
- Browse Movies with Filters
- Movie Details with Show Times
- Interactive Seat Selection
- Food & Beverage Ordering
- Promo Code Application
- Payment Method Selection
- Booking History
- Responsive Design

## Tech Stack

- React.js
- React Router DOM
- Axios for API calls
- Context API for state management
- CSS3 for styling

## Environment Variables

Create a `.env` file in the root directory:

```
REACT_APP_API_URL=https://your-backend-url.com/api
```

For local development:
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Installation

```bash
npm install
```

## Running the Application

### Development Mode
```bash
npm start
```

The app will open at `http://localhost:3000`

### Production Build
```bash
npm run build
```

## Deployment on Render

1. Push code to GitHub
2. Create new **Static Site** on Render
3. Connect to `yazhr/bookmyshowfrontend` repository
4. Configure:
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `build`
5. Add Environment Variable:
   - `REACT_APP_API_URL` = `https://your-backend-url.com/api`
6. Deploy!

## Features Overview

### Authentication
- Register with name, email, phone, password
- Login with email and password
- Protected routes for authenticated users

### Movie Browsing
- View all available movies
- Filter by language and genre
- Sort by rating, title, or release date
- Search movies by title

### Booking Flow
1. Select movie and show time
2. Choose seats (Normal/Premium/Recliner)
3. Add food & beverages (optional)
4. Apply promo code (optional)
5. Select payment method
6. Confirm booking

### Promo Codes
- `FIRST` - ₹100 off
- `SAVE100` - ₹100 off
- `WEEKEND` - ₹75 off
- `MOVIE50` - ₹50 off

## License

MIT
