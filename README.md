# ADRDE Agra Internal Dashboard Portal

A professional React + Tailwind CSS prototype for an internal ADRDE/DRDO-inspired workflow portal. The app uses mock local state only and keeps placeholder backend folders for later API integration.

## Features

- Dummy employee login with role selection
- Horizontal government/enterprise style navigation with dropdown menus
- Role-aware mock permissions for Para Head, Scientist, Technical Engineer, Staff, Intern, and Contractual Worker
- Dashboard metrics, charts, activity feed, notifications, calendar snapshot, and workflow timeline
- Meeting creation, editing, deletion, search, and filters
- Document upload simulation, preview, download, search, and filters
- Letter creation, approval, search, and filters
- Inventory item addition/request workflow, search, and filters
- User management view, role switching, and permission matrix
- Downloadable mock PDF meeting report
- Light and dark mode
- Responsive layout

## Tech Stack

- React
- Tailwind CSS
- Vite
- Mock JSON/local state only

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Build

```bash
npm run build
```

## Structure

```text
src/
  assets/
  components/
  context/
  hooks/
  mockData/
  pages/
  services/
  utils/
backend_placeholder/
  api/
  controllers/
  models/
```
