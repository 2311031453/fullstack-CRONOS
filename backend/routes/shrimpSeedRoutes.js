const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const shrimpSeedController = require('../controllers/shrimpSeedController');

router.use(authMiddleware);
router.use(roleMiddleware('farmer'));

router.route('/')
  .get(shrimpSeedController.getShrimpSeeds)
  .post(shrimpSeedController.createShrimpSeed);

router.route('/:seedId')
  .put(shrimpSeedController.updateShrimpSeed);

module.exports = router;