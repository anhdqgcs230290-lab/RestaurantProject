const express = require('express');
const router = express.Router();
const {
    getAllMenuItems,
    getMenuItem,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem
} = require('../controllers/menuItemController');

const upload = require('../../config/multerConfig');

router.route('/')
    .get(getAllMenuItems)
    .post(upload.single('image'), createMenuItem);

router.route('/:id')
    .get(getMenuItem)
    .put(upload.single('image'), updateMenuItem)
    .delete(deleteMenuItem);

module.exports = router;