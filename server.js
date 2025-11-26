const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files - cho phép truy cập hình ảnh
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/orders', require('./api/routes/orderRoute'));
app.use('/api/menu-items', require('./api/routes/menuItemRoute'));

// Basic route
app.get('/', (req, res) => {
    res.json({
        message: 'Restaurant Orders API',
        version: '1.0.0',
        endpoints: {
            orders: '/api/orders',
            menuItems: '/api/menu-items',
            uploads: '/uploads'
        }
    });
});

// Error handler middleware (phải đặt sau routes)
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});