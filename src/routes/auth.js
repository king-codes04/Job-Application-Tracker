const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const asyncHandler = require('../middleware/asyncHandler');

router.get('/register/candidate', authController.showCandidateRegister);
router.get('/register/employer', authController.showEmployerRegister);
router.get('/login', authController.showLogin);
router.post('/register/candidate', asyncHandler(authController.registerCandidate));
router.post('/register/employer', asyncHandler(authController.registerEmployer));
router.post('/login', asyncHandler(authController.login));
router.post('/logout', authController.logout);

module.exports = router;
