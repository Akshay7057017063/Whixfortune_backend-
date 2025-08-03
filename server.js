import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import { createTables } from './config/createTables.js';
import './config/db.js';
import cookieParser from 'cookie-parser';
dotenv.config();
import db from './config/db.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use(cookieParser());

await createTables();


app.use('/api', authRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
