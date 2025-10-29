const express = require('express');
const router = express.Router();
const purchaseController = require('../controllers/purchaseController');
const { isAuthenticated } = require('../middleware/authMiddleware');

// Registration Routes
router.get('/checkout/:songId', isAuthenticated, purchaseController.getCheckoutPage);
router.post('/checkout/:songId', isAuthenticated, purchaseController.processPurchase);

router.get('/my-songs', isAuthenticated, purchaseController.getMySongsPage);
router.get('/download/:songId', isAuthenticated, purchaseController.downloadSong);

module.exports = router;
