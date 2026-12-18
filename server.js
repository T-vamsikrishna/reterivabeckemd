const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');
const { uploadDirectory } = require('./middleware/cloudinary');
const itemRoutes = require('./routes/itemRoute');
const authRoutes = require('./routes/authRoute');
const favoriteRoutes = require('./routes/favoriteRoute');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDirectory, { index: false }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/favorites', favoriteRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
};

startServer().catch((error) => {
    console.error(`Failed to start server: ${error.message}`);
    process.exitCode = 1;
});