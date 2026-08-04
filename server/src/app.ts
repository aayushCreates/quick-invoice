import express from 'express';
import cors from 'cors';
import { getCorsOptions } from './config/cors.js';
import apiRouter from './routes/index.js';

const app = express();

// Global Middleware
app.use(cors(getCorsOptions()));
app.use(express.json());

// API Routes
app.use('/api', apiRouter);

export default app;
