//backend/routes/farmerRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const farmerController = require('../controllers/farmerController');

router.use(authMiddleware);
router.use(roleMiddleware('farmer')); // hanya farmer

// Stock
router.route('/stock')
  .get(farmerController.getStock)
  .put(farmerController.updateStock);

// Orders
router.get('/orders', farmerController.getOrders);
router.put('/orders/:orderId/status', farmerController.updateOrderStatus); // Diubah endpoint

module.exports = router;