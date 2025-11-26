const express = require('express');
const router = express.Router(); // goi router tu express
const {
    getAllOrders,
    getOrder,
    createOrder,
    updateOrder,
    deleteOrder,
    updateOrderStatus
} = require('../controllers/orderController');
// Routes for /api/orders
router.route('/')
    .get(getAllOrders)
    .post(createOrder);

// Routes for /api/orders/:id
router.route('/:id')
    .get(getOrder)
    .put(updateOrder)
    .delete(deleteOrder);

// Route for updating order status
router.patch('/:id/status', updateOrderStatus);

module.exports = router;