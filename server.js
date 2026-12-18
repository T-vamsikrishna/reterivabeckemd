
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
const { uploadDirectory } = require('./middleware/cloudinary');

const itemRoutes = require('./routes/itemRoute');
const authRoutes = require('./routes/authRoute');
const favoriteRoutes = require('./routes/favoriteRoute');

const app = express();

// =====================================
// CORS CONFIGURATION
// =====================================

const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',

    // Replace with your actual deployed frontend URL
    'https://your-frontend-domain.vercel.app'
];

const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests without an Origin header
        // and requests from approved frontend domains.
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(
            new Error(`CORS blocked for origin: ${origin}`)
        );
    },

    methods: [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'OPTIONS'
    ],

    allowedHeaders: [
        'Content-Type',
        'Authorization'
    ],

    optionsSuccessStatus: 204
};

// CORS must be registered before routes
app.use(cors(corsOptions));

// =====================================
// GENERAL MIDDLEWARE
// =====================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads
app.use(
    '/uploads',
    express.static(uploadDirectory, {
        index: false
    })
);

// =====================================
// API ROUTES
// =====================================

app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/favorites', favoriteRoutes);

// =====================================
// HEALTH CHECK
// =====================================

app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        status: 'Server is running',
        message: 'Retrievia API is working'
    });
});

// =====================================
// NOT FOUND HANDLER
// =====================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// =====================================
// ERROR HANDLER
// =====================================

app.use((err, req, res, next) => {
    console.error('Server Error:', err.message);

    res.status(err.status || 500).json({
        success: false,
        error: err.message || 'Internal server error'
    });
});

// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Retrievia server running on port ${PORT}`);
            console.log('CORS enabled for approved frontend origins');
        });

    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();
