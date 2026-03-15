# CSV Ingestion Module

This repository contains a professional, demo-ready CSV ingestion tool with a Next.js frontend and a NestJS backend. The application allows users to upload CSV files, preview and map columns to required system fields, validate data, and import standardized records for review.

## Features

- **CSV Upload and Preview:** Upload a CSV file and preview its contents before import.
- **Column Mapping:** Map CSV columns to required system fields using a guided UI with semantic suggestions.
- **Data Validation:** Built-in email validation and basic data checks before import.
- **Import and Review:** Import mapped records and review them in a paginated table with serial numbers.
- **Minimal, Professional UI:** Clean, light-only interface suitable for demos and production.

## Technology Stack

- **Frontend:** Next.js (TypeScript, Tailwind CSS)
- **Backend:** NestJS (TypeScript, csv-parse)

## Getting Started

### Prerequisites
- Node.js 20.x recommended
- npm (comes with Node.js)

### Installation
Clone the repository and install dependencies for both frontend and backend:

```bash
git clone <this-repo-url>
cd aipgenius
npm install
cd server
npm install
cd ..
```

### Running the Application (Development)
To start both frontend and backend concurrently:

```bash
npm run dev:all
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

To run only the frontend:

```bash
npm run dev
```

To run only the backend:

```bash
npm run dev:server
```

### Usage
1. Open http://localhost:3000 in your browser.
2. Upload a CSV file using the provided UI.
3. Map CSV columns to required fields (semantic suggestions provided).
4. Preview and validate the data.
5. Import records and review them in the system.

### Docker Support
To build and run the application using Docker:

```bash
docker compose build
docker compose up
```

## Project Structure

- `src/` — Next.js frontend
- `server/` — NestJS backend
- `docker-compose.yml` — Multi-service orchestration
- `Dockerfile` / `server/Dockerfile` — Container definitions

## Deployment

- The frontend can be deployed to Vercel or any static hosting supporting Next.js.
- The backend should be deployed to a Node.js-compatible server or container platform.

## License

This project is provided for demonstration and educational purposes. Please review the code and adapt as needed for production use.
