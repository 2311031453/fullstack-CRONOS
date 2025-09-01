const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middlewares/authMiddleware');
const farmLocationController = require('../controllers/farmLocationController');

router.use(authMiddleware);
router.use(roleMiddleware('farmer'));

router.route('/')
  .get(farmLocationController.getFarmLocations)
  .post(farmLocationController.createFarmLocation);

router.route('/:locationId')
  .put(farmLocationController.updateFarmLocation)
  .delete(farmLocationController.deleteFarmLocation);

module.exports = router;