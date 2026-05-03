const express = require('express');
const router = express.Router();
const { 
  createOrder, 
  getOrderById, 
  getMyOrders, 
  getSellerOrders, 
  updateOrderStatus 
} = require('../controllers/orderController');
const { protect, roleCheck } = require('../middleware/authMiddleware');

router.post('/', protect, createOrder);
router.get('/myorders', protect, getMyOrders);
router.get('/sellerorders', protect, roleCheck(['seller', 'dealer']), getSellerOrders);
router.get('/:id', protect, getOrderById);
router.put('/:id/status', protect, roleCheck(['seller', 'dealer']), updateOrderStatus);

module.exports = router;
