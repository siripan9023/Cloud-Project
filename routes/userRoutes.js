const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { isAuthenticated } = require('../middleware/authMiddleware');

router.get('/profile/edit', isAuthenticated, userController.getProfileEditPage);
router.post('/profile/edit', isAuthenticated, userController.postUpdateProfile);

module.exports = router;