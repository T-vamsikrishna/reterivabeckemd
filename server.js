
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

const localOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173'
];
const deployedOrigins = (process.env.FRONTEND_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
const allowedOrigins = [...new Set([...localOrigins, ...deployedOrigins])];

const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests without an origin
        if (!origin) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        console.error('Blocked CORS origin:', origin);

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

// CORS MUST come before all API routes
app.use(cors(corsOptions));

// =====================================
// GENERAL MIDDLEWARE
// =====================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =====================================
// STATIC UPLOADS
// =====================================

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
            console.log('CORS middleware initialized');
            console.log('Allowed origins:', allowedOrigins);
        });

    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();
