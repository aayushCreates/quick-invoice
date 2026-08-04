# Quick Invoice

A full-stack web application for generating and managing invoices quickly and efficiently. 

## Project Structure

This repository uses a standard client-server architecture:

- **`/client`**: The frontend application built with React, Vite, and TypeScript.
- **`/server`**: The backend API server built with Node.js, Express, and TypeScript.

## Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm 

### Running the Client

1. Navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file and set up your environment variables (e.g., `GEMINI_API_KEY`).
4. Start the development server:
   ```bash
   npm run dev
   ```

### Running the Server

1. Navigate to the server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example` and fill in the necessary API keys and credentials (e.g., Google Sheets API keys).
4. Start the server:
   ```bash
   npm run dev
   ```

## Features
- Generate beautiful, customized invoices in seconds
- Save invoice history and stats
- Export invoices to PDF
- Integration with Google Sheets API

## License
MIT
