const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const feedController = require('../controllers/feedController');

router.use(authMiddleware);
router.use(roleMiddleware('farmer'));

router.route('/')
  .get(feedController.getFeedRecords)
  .post(feedController.createFeedRecord);

router.get('/summary', feedController.getFeedSummary);

module.exports = router;