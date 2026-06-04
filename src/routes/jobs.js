const express = require('express');
const router = express.Router();
const jobsController = require('../controllers/jobsController');
const { requireAuth } = require('../middleware/auth');
const { requireCandidate } = require('../middleware/role');
const asyncHandler = require('../middleware/asyncHandler');

router.get('/', requireAuth, requireCandidate, asyncHandler(jobsController.listOpenJobs));
router.get('/:id', requireAuth, requireCandidate, asyncHandler(jobsController.showJobDetails));

module.exports = router;
