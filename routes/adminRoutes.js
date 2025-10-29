const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAuthenticated, isAdmin } = require('../middleware/authMiddleware');

router.use('/admin', isAuthenticated, isAdmin);

router.get('/admin/dashboard', adminController.getDashboard);

router.get('/admin/users', adminController.getUsersPage);
router.post('/admin/users/delete/:userId', adminController.deleteUser);

// Song Management
router.get('/admin/songs', adminController.getSongsPage);
router.post('/admin/songs/delete/:songId', adminController.deleteSong);

// Report Management Routes
router.get('/admin/reports', adminController.getReportsPage);
router.post('/admin/reports/resolve/:reportId', adminController.resolveReport);

module.exports = router;