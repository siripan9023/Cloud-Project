const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { isAuthenticated } = require('../middleware/authMiddleware');

// handle submitting a report for a song
router.post('/report/:songId', isAuthenticated, reportController.postReport);

module.exports = router;