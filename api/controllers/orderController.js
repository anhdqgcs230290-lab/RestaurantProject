const Order = require('../models/orderModel');
const MenuItem = require('../models/menuItemModel');

// @desc    Get all orders
// @route   GET /api/orders
// @access  Public
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error.message
        });
    }
};

// @desc    Get single order (hỗ trợ tìm ORD1, ORD01, ORD001)
// @route   GET /api/orders/:id
// @access  Public
exports.getOrder = async (req, res) => {
    try {
        let orderId = req.params.id;

        // Chuẩn hóa ID: ORD1 -> ORD001, 1 -> ORD001
        if (/^ORD\d+$/i.test(orderId)) {
            const num = orderId.replace(/^ORD/i, '');
            orderId = 'ORD' + num.padStart(3, '0');
        } else if (/^\d+$/.test(orderId)) {
            orderId = 'ORD' + orderId.padStart(3, '0');
        }

        const order = await Order.findOne({ orderId });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.status(200).json({
            success: true,
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error.message
        });
    }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Public
exports.createOrder = async (req, res) => {
    try {
        // Chuẩn hóa orderId: ORD1 -> ORD001, 1 -> ORD001
        if (req.body.orderId) {
            if (/^ORD\d+$/i.test(req.body.orderId)) {
                const num = req.body.orderId.replace(/^ORD/i, '');
                req.body.orderId = 'ORD' + num.padStart(3, '0');
            } else if (/^\d+$/.test(req.body.orderId)) {
                req.body.orderId = 'ORD' + req.body.orderId.padStart(3, '0');
            }
        } else {
            return res.status(400).json({
                success: false,
                message: 'Please provide orderId'
            });
        }

        // Xử lý items
        if (req.body.items && req.body.items.length > 0) {
            for (let item of req.body.items) {
                // Chuẩn hóa menuItemId: 1 -> 001
                if (item.menuItemId && /^\d+$/.test(item.menuItemId)) {
                    item.menuItemId = item.menuItemId.padStart(3, '0');
                }

                // Tìm menu item trong database
                const menuItem = await MenuItem.findOne({ menuItemId: item.menuItemId });

                if (!menuItem) {
                    return res.status(404).json({
                        success: false,
                        message: `Menu item not found: ${item.menuItemId}`
                    });
                }

                if (!menuItem.isAvailable) {
                    return res.status(400).json({
                        success: false,
                        message: `Menu item not available: ${menuItem.name}`
                    });
                }

                // Tự động gán name và price từ database
                item.name = menuItem.name;
                item.price = menuItem.price;
            }

            // Tính tổng tiền
            req.body.totalAmount = req.body.items.reduce((total, item) => {
                return total + (item.price * item.quantity);
            }, 0);
        }

        const order = await Order.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Order created successfully',
            data: order
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Failed to create order',
            error: error.message
        });
    }
};

// @desc    Update order
// @route   PUT /api/orders/:id
// @access  Public
exports.updateOrder = async (req, res) => {
    try {
        let orderId = req.params.id;

        // Chuẩn hóa ID
        if (/^ORD\d+$/i.test(orderId)) {
            const num = orderId.replace(/^ORD/i, '');
            orderId = 'ORD' + num.padStart(3, '0');
        } else if (/^\d+$/.test(orderId)) {
            orderId = 'ORD' + orderId.padStart(3, '0');
        }

        // Xử lý items nếu có cập nhật
        if (req.body.items && req.body.items.length > 0) {
            for (let item of req.body.items) {
                if (item.menuItemId && /^\d+$/.test(item.menuItemId)) {
                    item.menuItemId = item.menuItemId.padStart(3, '0');
                }

                const menuItem = await MenuItem.findOne({ menuItemId: item.menuItemId });

                if (menuItem) {
                    item.name = menuItem.name;
                    item.price = menuItem.price;
                }
            }

            req.body.totalAmount = req.body.items.reduce((total, item) => {
                return total + (item.price * item.quantity);
            }, 0);
        }

        const order = await Order.findOneAndUpdate(
            { orderId },
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Order updated successfully',
            data: order
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Failed to update order',
            error: error.message
        });
    }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Public
exports.deleteOrder = async (req, res) => {
    try {
        let orderId = req.params.id;

        // Chuẩn hóa ID
        if (/^ORD\d+$/i.test(orderId)) {
            const num = orderId.replace(/^ORD/i, '');
            orderId = 'ORD' + num.padStart(3, '0');
        } else if (/^\d+$/.test(orderId)) {
            orderId = 'ORD' + orderId.padStart(3, '0');
        }

        const order = await Order.findOneAndDelete({ orderId });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Order deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error.message
        });
    }
};

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Public
exports.updateOrderStatus = async (req, res) => {
    try {
        let orderId = req.params.id;

        // Chuẩn hóa ID
        if (/^ORD\d+$/i.test(orderId)) {
            const num = orderId.replace(/^ORD/i, '');
            orderId = 'ORD' + num.padStart(3, '0');
        } else if (/^\d+$/.test(orderId)) {
            orderId = 'ORD' + orderId.padStart(3, '0');
        }

        const { status } = req.body;

        const order = await Order.findOneAndUpdate(
            { orderId },
            { status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Order status updated successfully',
            data: order
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Failed to update order status',
            error: error.message
        });
    }
};