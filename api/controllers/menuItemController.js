const MenuItem = require('../models/menuItemModel');
const path = require('path');
const fs = require('fs');

// @desc    Get all menu items
// @route   GET /api/menu-items
// @access  Public
exports.getAllMenuItems = async (req, res) => {
    try {
        const { category, available } = req.query;
        let filter = {};

        if (category) {
            filter.category = category;
        }

        if (available !== undefined) {
            filter.isAvailable = available === 'true';
        }

        const menuItems = await MenuItem.find(filter).sort({ menuItemId: 1 });

        res.status(200).json({
            success: true,
            count: menuItems.length,
            data: menuItems
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error.message
        });
    }
};

// @desc    Get single menu item (hỗ trợ tìm 1, 01, 001)
// @route   GET /api/menu-items/:id
// @access  Public
exports.getMenuItem = async (req, res) => {
    try {
        let menuItemId = req.params.id;

        // Chuẩn hóa ID: 1 -> 001, 01 -> 001
        if (/^\d+$/.test(menuItemId)) {
            menuItemId = menuItemId.padStart(3, '0');
        }

        const menuItem = await MenuItem.findOne({ menuItemId });

        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: 'Menu item not found'
            });
        }

        res.status(200).json({
            success: true,
            data: menuItem
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error.message
        });
    }
};

// @desc    Create new menu item (with image upload)
// @route   POST /api/menu-items
// @access  Public
exports.createMenuItem = async (req, res) => {
    try {
        // Chuẩn hóa menuItemId: 1 -> 001, 01 -> 001
        if (req.body.menuItemId && /^\d+$/.test(req.body.menuItemId)) {
            req.body.menuItemId = req.body.menuItemId.padStart(3, '0');
        }

        // Nếu có file upload, lưu đường dẫn
        if (req.file) {
            req.body.image = '/uploads/menu-items/' + req.file.filename;
        }

        const menuItem = await MenuItem.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Menu item created successfully',
            data: menuItem
        });
    } catch (error) {
        // Xóa file đã upload nếu tạo menu item thất bại
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }

        res.status(400).json({
            success: false,
            message: 'Failed to create menu item',
            error: error.message
        });
    }
};

// @desc    Update menu item (with image upload)
// @route   PUT /api/menu-items/:id
// @access  Public
exports.updateMenuItem = async (req, res) => {
    try {
        let menuItemId = req.params.id;

        // Chuẩn hóa ID
        if (/^\d+$/.test(menuItemId)) {
            menuItemId = menuItemId.padStart(3, '0');
        }

        // Tìm menu item cũ
        const oldMenuItem = await MenuItem.findOne({ menuItemId });

        if (!oldMenuItem) {
            // Xóa file mới upload nếu không tìm thấy menu item
            if (req.file) {
                fs.unlinkSync(req.file.path);
            }
            return res.status(404).json({
                success: false,
                message: 'Menu item not found'
            });
        }

        // Nếu có file mới, cập nhật đường dẫn và xóa file cũ
        if (req.file) {
            req.body.image = '/uploads/menu-items/' + req.file.filename;

            // Xóa ảnh cũ nếu tồn tại
            if (oldMenuItem.image && oldMenuItem.image !== '') {
                const oldImagePath = path.join(__dirname, '../../', oldMenuItem.image);
                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath);
                }
            }
        }

        const menuItem = await MenuItem.findOneAndUpdate(
            { menuItemId },
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        res.status(200).json({
            success: true,
            message: 'Menu item updated successfully',
            data: menuItem
        });
    } catch (error) {
        // Xóa file đã upload nếu update thất bại
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }

        res.status(400).json({
            success: false,
            message: 'Failed to update menu item',
            error: error.message
        });
    }
};

// @desc    Delete menu item
// @route   DELETE /api/menu-items/:id
// @access  Public
exports.deleteMenuItem = async (req, res) => {
    try {
        let menuItemId = req.params.id;

        // Chuẩn hóa ID
        if (/^\d+$/.test(menuItemId)) {
            menuItemId = menuItemId.padStart(3, '0');
        }

        const menuItem = await MenuItem.findOneAndDelete({ menuItemId });

        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: 'Menu item not found'
            });
        }

        // Xóa ảnh nếu tồn tại
        if (menuItem.image && menuItem.image !== '') {
            const imagePath = path.join(__dirname, '../../', menuItem.image);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        res.status(200).json({
            success: true,
            message: 'Menu item deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server Error',
            error: error.message
        });
    }
};