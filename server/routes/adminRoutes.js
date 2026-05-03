const express = require('express');
const router = express.Router();
const { 
  getAdminStats, 
  getAllUsers, 
  getAllOrders 
} = require('../controllers/adminController');
const { protect, roleCheck } = require('../middleware/authMiddleware');

// Protect all admin routes
router.use(protect);
router.use(roleCheck(['admin']));

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.get('/orders', getAllOrders);

module.exports = router;
