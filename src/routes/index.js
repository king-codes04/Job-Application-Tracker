const express = require('express');
const path = require('path');
const router = express.Router();

const health = require('../controllers/healthController');

router.get('/', (req, res) => res.sendFile(path.join(__dirname, '../public/index.html')));
router.get('/health', health.ping);

module.exports = router;
