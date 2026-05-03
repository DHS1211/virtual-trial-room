const express = require('express');
const router = express.Router();
const { 
  getProducts, 
  getProductById, 
  createProduct, 
  updateProduct, 
  deleteProduct, 
  getMyProducts,
  uploadProductImages,
  getAllProductsAdmin
} = require('../controllers/productController');
const { protect, roleCheck } = require('../middleware/authMiddleware');
const upload = require('../middleware/productUploadMiddleware');

router.get('/all-admin', protect, roleCheck(['admin']), getAllProductsAdmin);
router.get('/', getProducts);
router.get('/myproducts', protect, roleCheck(['seller', 'dealer']), getMyProducts);
router.post('/upload-images', protect, roleCheck(['seller', 'dealer']), upload.array('images', 5), uploadProductImages);
router.get('/:id', getProductById);
router.post('/', protect, roleCheck(['seller', 'dealer']), createProduct);
router.put('/:id', protect, roleCheck(['seller', 'dealer']), updateProduct);
router.delete('/:id', protect, roleCheck(['seller', 'dealer']), deleteProduct);

module.exports = router;
