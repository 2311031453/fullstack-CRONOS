// backend/app.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const authRoutes = require('./routes/authRoutes');
const farmerRoutes = require('./routes/farmerRoutes');
const clientRoutes = require('./routes/clientRoutes');

// Import routes baru
const farmLocationRoutes = require('./routes/farmLocationRoutes');
const shrimpSeedRoutes = require('./routes/shrimpSeedRoutes');
const feedRoutes = require('./routes/feedRoutes');
const traceabilityRoutes = require('./routes/traceabilityRoutes');

const errorMiddleware = require('./middlewares/errorMiddleware');

const app = express();

// 🔥 MIDDLEWARE DEBUG: Tambahkan middleware untuk debugging request
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  next();
});

// Security middlewares
app.use(helmet());
app.use(cors({
  origin: true, // Mengizinkan semua origin
  credentials: true
}));

// ⚠️ MIDDLEWARE PENTING: Pastikan express.json() dan express.urlencoded() 
// ditempatkan SEBELUM routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/farmer', farmerRoutes);
app.use('/api/farmer/locations', farmLocationRoutes);
app.use('/api/farmer/seeds', shrimpSeedRoutes);
app.use('/api/farmer/feed', feedRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/traceability', traceabilityRoutes); // Route terpisah untuk traceability

// Error handling middleware
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});