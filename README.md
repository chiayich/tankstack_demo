# TanStack Query Demo

A simple demonstration application showcasing TanStack Query (formerly React Query) for efficient data fetching and state management in React applications.

## Features

- React 19 with TypeScript
- TanStack Query for data fetching
- Vite for fast development and building
- Example API integration with JSONPlaceholder

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

```bash
npm install
```

### Development

Run the development server:

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:5173` (or the port shown in the terminal).

### Build

Build the application for production:

```bash
npm run build
```

### Preview

Preview the production build locally:

```bash
npm run preview
```

### Type Checking

Run TypeScript type checking:

```bash
npm run lint
```

## Project Structure

```
tankstack_demo/
├── src/
│   ├── App.tsx          # Main application component with TanStack Query example
│   ├── main.tsx         # Application entry point
│   └── index.css        # Global styles
├── public/              # Static assets
├── index.html           # HTML entry point
├── vite.config.ts       # Vite configuration
├── tsconfig.json        # TypeScript configuration
└── package.json         # Project dependencies and scripts
```

## What is TanStack Query?

TanStack Query is a powerful data-fetching and state management library for React applications. It provides:

- Automatic caching
- Background refetching
- Request deduplication
- Optimistic updates
- And much more!

This demo shows a basic example of fetching user data from an API with automatic caching and manual refetch capabilities.

## Learn More

- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
