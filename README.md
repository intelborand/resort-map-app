# Resort Map App

A full-stack resort map application built with React (frontend) and Node.js/Express (API server). The app displays an interactive resort map, allowing users to view and book resort amenities.

## Getting Started

### Prerequisites

- Node.js (v16+ recommended)
- npm

### Installation

1. Clone the repository.
2. Install dependencies for both the frontend and API server:

   ```bash
   cd resort-map-app
   npm install
   cd api-server
   npm install
   ```

### Running the App

To launch both the backend and frontend together, run from the `resort-map-app` directory:

```bash
npm run dev
```

- The frontend will be available at [http://localhost:3000](http://localhost:3000).
- The API server will run on its configured port (see `api-server/src/server.ts`).

### Running Tests

From the `ResortMapCodeTest` directory:

To run all tests using Vitest directly:

```bash
npx vitest run
```

To run tests in watch mode (auto-restart on file changes):

```bash
npx vitest
```

## Project Structure

- `resort-map-app/` – React frontend
- `resort-map-app/api-server/` – Node.js/Express API server
- `public/assets/` – Map and UI assets

## Design Decisions & Trade-offs

- **Separation of Concerns:** The frontend and API server are kept in separate folders for clarity and maintainability.
- **Simplicity:** The API uses a simple JSON file for bookings to avoid database complexity, making setup and testing easier.
- **UI:** The map UI is kept minimal and focused on core features (viewing and booking amenities) to ensure a smooth user experience.
- **Skipped Features:** Advanced authentication, real-time updates, and persistent storage were omitted to keep the codebase simple and easy to review.

## Learn More

- [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started)
- [React documentation](https://reactjs.org/)
