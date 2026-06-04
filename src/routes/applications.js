const express = require('express');
const router = express.Router();
const applicationsController = require('../controllers/applicationsController');
const { requireAuth } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

router.get('/', requireAuth, asyncHandler(applicationsController.listApplications));
router.get('/new', requireAuth, asyncHandler(applicationsController.showNewApplication));
router.post('/', requireAuth, asyncHandler(applicationsController.createApplication));
router.get('/:id/edit', requireAuth, asyncHandler(applicationsController.showEditApplication));
router.post('/:id', requireAuth, asyncHandler(applicationsController.updateApplication));
router.post('/:id/delete', requireAuth, asyncHandler(applicationsController.deleteApplication));

module.exports = router;
