const Song = require('../models/Song');
const path = require('path');
const fs = require('fs');

const purchaseController = {
  /**
   * Display the checkout page for a specific song
   */
  getCheckoutPage: async (req, res) => {
    try {
      const { songId } = req.params;
      const song = await Song.findById(songId).populate('artist', 'username');

      if (!song || song.owner) {
        req.flash('error_msg', 'This song is not available for purchase.');
        return res.redirect('/songs');
      }

      res.render('pages/checkout', {
        pageTitle: 'Order Summary',
        song: song
      });

    } catch (error) {
      console.error('Error getting checkout page:', error);
      res.redirect('/songs');
    }
  },

  /**
   * Process the final purchase (The Atomic Operation)
   */
  processPurchase: async (req, res) => {
    try {
      const { songId } = req.params;
      const buyerId = req.session.user.id;

      const updatedSong = await Song.findOneAndUpdate(
        { _id: songId, owner: null },
        { owner: buyerId },
        { new: true }
      );

      if (updatedSong) {
        req.flash('success_msg', `Congratulations! You now own "${updatedSong.title}".`);
        res.redirect('/my-songs');
      } else {
        req.flash('error_msg', 'Sorry, this song was just sold. Please try another one.');
        res.redirect('/songs');
      }
    } catch (error) {
      console.error('Error processing purchase:', error);
      req.flash('error_msg', 'An error occurred during your purchase.');
      res.redirect('/songs');
    }
  },

  /**
   * Display the user's purchased songs page
   */
  getMySongsPage: async (req, res) => {
    try {
      const songs = await Song.find({ owner: req.session.user.id })
        .populate('artist', 'username')
        .sort({ createdAt: -1 });
      
      res.render('pages/my-songs', {
        pageTitle: 'My Purchased Songs',
        songs: songs
      });
    } catch (error) {
      console.error('Error getting purchased songs:', error);
      res.redirect('/');
    }
  },

  /**
   * Handle song download for owners
   */
  downloadSong: async (req, res) => {
    try {
      const { songId } = req.params;
      const song = await Song.findById(songId);

      // ตรวจสอบว่ามีเพลงจริง และผู้ใช้เป็นเจ้าของจริง
      if (!song || !song.owner || song.owner.toString() !== req.session.user.id) {
        req.flash('error_msg', 'คุณไม่มีสิทธิ์ดาวน์โหลดเพลงนี้');
        return res.redirect('/my-songs');
      }

      // ตรวจสอบว่ามี Path ไปยังไฟล์บน S3 หรือไม่
      if (song.song_file_path) {
        // ทำการ Redirect ให้เบราว์เซอร์ไปที่ URL ของ S3 โดยตรง
        // เบราว์เซอร์จะจัดการเรื่องการดาวน์โหลดให้เอง
        res.redirect(song.song_file_path);
      } else {
        req.flash('error_msg', 'ไม่พบไฟล์เพลง กรุณาติดต่อผู้ดูแลระบบ');
        res.redirect('/my-songs');
      }

    } catch (error)
    {
      console.error('Error processing download:', error);
      req.flash('error_msg', 'เกิดข้อผิดพลาดในการดาวน์โหลด');
      res.redirect('/my-songs');
    }
  }
};

module.exports = purchaseController;