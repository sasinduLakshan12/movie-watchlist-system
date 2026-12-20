# Movie Watchlist & Review Management System

A full-stack personal movie collection, watchlist, rating, review, and analytics web application built with **React + Vite + Tailwind CSS** and **Node.js + Express** using **atomic JSON file persistence** (no external database or third-party movie API required).

## Features

- **Dashboard**: Summary metrics (Total Movies, Watched, Watchlist, Average Rating), featured movie highlight, and recently added titles.
- **All Movies**: Search by title/director/genre, filter by genre, release year, watch status, and minimum rating, plus sorting.
- **Watchlist**: Dedicated view for `PLANNED` and `WATCHING` movies with quick status transitions (`Start Watching`, `Mark Watched`).
- **Watched & Favorites**: Separate views for completed watch history (with completion dates, ratings, and reviews) and favorite movies.
- **Movie Details**: Full movie metadata, synopsis, status selector, favorite toggle, interactive 1–10 rating & personal review editor, edit modal, and delete confirmation.
- **Add / Edit Movie**: Reusable modal accessible from anywhere (and `/add-movie` route) with client- and server-side validation.
- **Statistics**: Interactive Recharts visualizations for genre distribution, monthly viewing activity, watch status breakdown, rating distribution, and total watch time.
- **Persistent JSON Storage**: Backend serializes and atomically writes records to `backend/data/movies.json` so data persists across server restarts without file corruption.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router, Axios, Recharts, Lucide React
- **Backend**: Node.js, Express.js, CORS, File-based JSON storage (`node:fs/promises`)

## Project Structure

```text
Movie-Watchlists/
├── backend/
│   ├── data/
│   │   └── movies.json          # Auto-created & persisted movie records
│   ├── src/
│   │   ├── routes/
│   │   │   ├── movies.js        # /api/movies CRUD + search/filters
│   │   │   └── statistics.js    # /api/statistics aggregation
│   │   ├── storage/
│   │   │   └── movieStore.js    # Serialized atomic JSON file store
│   │   ├── utils/
│   │   │   ├── statistics.js    # Viewing statistics calculations
│   │   │   └── validation.js    # Payload validation & normalization
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   └── api.test.js          # Automated REST API integration tests
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/          # MovieCard, MovieFormModal, Sidebar, Navbar, etc.
    │   ├── context/             # MovieContext global state & actions
    │   ├── layouts/             # Responsive MainLayout with mobile drawer
    │   ├── pages/               # Dashboard, AllMovies, Watchlist, Watched, Favorites, Statistics, MovieDetails, AddMovie
    │   └── services/            # Axios REST API client
    ├── vite.config.js           # Proxies /api to http://localhost:5000
    └── package.json
```

## Setup & Running Locally

### 1. Start the Backend Server

```bash
cd backend
npm install
npm start
```

The Express API runs on `http://localhost:5000` (and creates `backend/data/movies.json` automatically on first request).

### 2. Start the Frontend App

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/movies` | List movies (supports `search`, `genre`, `year`, `status`, `minRating`, `favorite`, `sort`) |
| `GET` | `/api/movies/:id` | Retrieve a single movie |
| `POST` | `/api/movies` | Create a new movie record |
| `PUT` | `/api/movies/:id` | Update movie details, status, rating, review, or favorite |
| `DELETE` | `/api/movies/:id` | Delete a movie record |
| `GET` | `/api/statistics` | Return calculated viewing statistics |

## Running Tests

### Backend API Integration Tests

```bash
cd backend
npm test
```

### Frontend Lint & Production Build

```bash
cd frontend
npm run lint
npm run build
```
