const express = require('express');
const router = express.Router();
const { getCart, addToCart, removeFromCart, clearCart, updateCartItemQuantity } = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getCart);
router.post('/add', protect, addToCart);
router.put('/update', protect, updateCartItemQuantity);
router.delete('/:id', protect, removeFromCart);
router.delete('/', protect, clearCart);

module.exports = router;
