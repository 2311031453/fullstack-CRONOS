//backend/routes/clientRoutes.js
const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const clientController = require('../controllers/clientController');

router.use(authMiddleware);
router.use(roleMiddleware('client')); // hanya client

router.get('/auth-check', (req, res) => {
  res.json({
    success: true,
    user: req.user,
    message: 'Authenticated as client'
  });
});

// Farmers
router.get('/farmers', clientController.getFarmers);

// Orders
router.route('/orders')
  .get(clientController.getOrders)
  .post(clientController.createOrder);

router.put('/orders/:orderId/complete', clientController.completeOrder);
router.get('/orders/:orderId/tracking', clientController.getOrderTracking);

module.exports = router;
