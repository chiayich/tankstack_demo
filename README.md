# TanStack Demo

A comprehensive demo application showcasing the power of TanStack libraries including TanStack Query and TanStack Table.

## Features

- **TanStack Query**: Powerful data fetching and caching with automatic background refetching
- **TanStack Table**: Feature-rich table with sorting, filtering, and pagination
- **React 19**: Latest React features with TypeScript support
- **Tailwind CSS**: Modern utility-first CSS framework
- **Vite**: Lightning-fast build tool and development server

## What This Demo Shows

This application demonstrates:

1. **Data Fetching with TanStack Query**
   - Automatic caching of API responses
   - Loading states
   - Error handling
   - Background refetching

2. **Table Features with TanStack Table**
   - Column sorting (click headers to sort)
   - Global search/filtering
   - Pagination with customizable page size
   - Responsive design

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install
```

### Development

```bash
# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173/`

### Build

```bash
# Build for production
npm run build
```

### Preview Production Build

```bash
# Preview the production build locally
npm run preview
```

## Project Structure

```
tankstack_demo/
├── src/
│   ├── App.tsx          # Main application component
│   ├── main.tsx         # Application entry point
│   └── index.css        # Global styles with Tailwind
├── public/              # Static assets
├── index.html           # HTML template
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
├── vite.config.ts       # Vite configuration
└── tailwind.config.js   # Tailwind CSS configuration
```

## Technologies Used

- **React 19**: A JavaScript library for building user interfaces
- **TypeScript**: Typed superset of JavaScript
- **TanStack Query**: Powerful asynchronous state management
- **TanStack Table**: Headless UI for building tables
- **Tailwind CSS**: Utility-first CSS framework
- **Vite**: Next-generation frontend tooling

## Learn More

- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [TanStack Table Documentation](https://tanstack.com/table/latest)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vite.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com)

## License

MIT
