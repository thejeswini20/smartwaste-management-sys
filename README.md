# Smart Waste Collection Management

A full-stack web application for smart waste collection management. It includes a React + Vite frontend, an Express + MongoDB backend, live route tracking, bin monitoring, alerts, analytics, and a chatbot experience for waste operations.

## Features

- Smart waste bin monitoring and management
- Route planning and optimization views
- Dashboard with alerts and analytics
- Real-time notifications and chat support
- Docker-based MongoDB setup

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express, MongoDB, Socket.IO
- Dev tooling: Docker Compose, npm

## Project Structure

- client/: React frontend
- server/: Express backend and API
- docker-compose.yml: MongoDB container configuration

## Prerequisites

- Node.js 18+
- npm
- Docker (for MongoDB)

## Installation

1. Clone the repository
2. Install root dependencies:
   ```bash
   npm install
   ```
3. Install client and server dependencies:
   ```bash
   npm run install:all
   ```
4. Create the backend environment file:
   ```bash
   cp server/.env.example server/.env
   ```
   Update the values in server/.env as needed.

## Running the App

### Start MongoDB

```bash
npm run mongo:up
```

### Start the full application

```bash
npm run dev
```

This starts:
- the backend on http://localhost:5000
- the frontend on http://localhost:5173

## Seed Sample Data

```bash
npm --prefix server run seed
```

## Stop MongoDB

```bash
npm run mongo:down
```

## Notes

- The backend expects MongoDB to be running before the server starts.
- Ensure the values in server/.env match your local environment.
