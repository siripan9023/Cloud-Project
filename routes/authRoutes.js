const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Registration Routes
router.get('/register', authController.getRegisterPage);
router.post('/register', authController.postRegister);

// Login Routes
router.get('/login', authController.getLoginPage);
router.post('/login', authController.postLogin);

// Logout Route
router.get('/logout', authController.logout);

module.exports = router;
