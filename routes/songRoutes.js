const express = require('express');
const router = express.Router();
const songController = require('../controllers/songController');
const uploadMiddleware = require('../middleware/uploadMiddleware');
const { isAuthenticated } = require('../middleware/authMiddleware');

router.get('/songs', songController.getAllSongs);
router.get('/songs/:songId', songController.getSongDetail);
router.get('/upload', isAuthenticated, songController.getUploadPage);

// Route to handle the song upload
router.post(
  '/upload', 
  isAuthenticated, 
  uploadMiddleware.fields([{ name: 'coverArt', maxCount: 1 }, { name: 'songFile', maxCount: 1 }]), 
  songController.postUploadSong
);

router.get('/manage-songs', isAuthenticated, songController.getManageSongsPage);

// Edit Song Page
router.get('/songs/edit/:songId', isAuthenticated, songController.getEditSongPage);
router.post('/songs/edit/:songId', isAuthenticated, songController.postUpdateSong);

router.post('/songs/delete/:songId', isAuthenticated, songController.deleteSong);

module.exports = router;

