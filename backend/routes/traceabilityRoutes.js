const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const traceabilityController = require('../controllers/traceabilityController');

router.use(authMiddleware);

router.get('/orders/:orderId', traceabilityController.getOrderTraceability);

module.exports = router;