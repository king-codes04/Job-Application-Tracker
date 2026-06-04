const express = require('express');
const router = express.Router();
const listingsController = require('../controllers/listingsController');
const { requireAuth } = require('../middleware/auth');
const { requireEmployer } = require('../middleware/role');
const asyncHandler = require('../middleware/asyncHandler');

router.get('/', requireAuth, requireEmployer, asyncHandler(listingsController.listListings));
router.get('/new', requireAuth, requireEmployer, listingsController.showNewListing);
router.post('/', requireAuth, requireEmployer, asyncHandler(listingsController.createListing));
router.get('/:id/applicants', requireAuth, requireEmployer, asyncHandler(listingsController.listApplicants));
router.post('/:id/applicants/:applicationId/status', requireAuth, requireEmployer, asyncHandler(listingsController.updateApplicantStatus));
router.get('/:id/edit', requireAuth, requireEmployer, asyncHandler(listingsController.showEditListing));
router.post('/:id', requireAuth, requireEmployer, asyncHandler(listingsController.updateListing));
router.post('/:id/delete', requireAuth, requireEmployer, asyncHandler(listingsController.deleteListing));

module.exports = router;
