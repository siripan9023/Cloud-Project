const fs = require('fs');
const path = require('path');
const Song = require('../models/Song');

const songController = {
  /**
   * get all songs for the main songs page
   */
  getAllSongs: async (req, res) => {
    try {
      const { genre } = req.query;
      let songs;
      let pageTitle = 'All Songs';
      
      const filter = { owner: null };
      if (genre) {
        filter.genre = genre;
        pageTitle = `${genre} Songs`;
      }
      
      songs = await Song.find(filter).populate('artist', 'username').sort({ createdAt: -1 });

      res.render('pages/songs', {
        pageTitle: pageTitle,
        songs: songs,
        currentGenre: genre || 'All',
      });

    } catch (error) {
      console.error('Error fetching songs:', error);
      res.redirect('/');
    }
  },

  /**
   * get a single song's detail page
   */
  getSongDetail: async (req, res) => {
    try {
      const { songId } = req.params;
      const song = await Song.findById(songId).populate('artist', 'username');

      if (!song) {
        req.flash('error_msg', 'Song not found.');
        return res.redirect('/songs');
      }

      // Find other songs by the same artist
      const otherSongs = await Song.find({ 
        artist: song.artist._id, 
        _id: { $ne: songId }
      }).limit(4);

      res.render('pages/song-detail', {
        pageTitle: song.title,
        song: song,
        otherSongs: otherSongs
      });

    } catch (error) {
      console.error('Error fetching song detail:', error);
      res.redirect('/songs');
    }
  },

  /**
   * get upload page
   */
  getUploadPage: (req, res) => {
    res.render('pages/upload-song', { pageTitle: 'Upload Song' });
  },

  postUploadSong: async (req, res) => {
    try {
      // ดึงข้อมูลจากฟอร์ม
      const { title, genre, price, description } = req.body;

      // ตรวจสอบว่าไฟล์ถูกอัปโหลดเรียบร้อยหรือไม่
      if (!req.files || !req.files.coverArt || !req.files.songFile) {
        req.flash('error_msg', 'กรุณาอัปโหลดทั้งไฟล์ปกและไฟล์เพลง');
        return res.redirect('/upload');
      }

      const coverArtFile = req.files.coverArt[0];
      const songFile = req.files.songFile[0];

      // สร้าง document ใหม่สำหรับเพลง โดยใช้ URL จาก S3 ที่ multer-s3 ส่งกลับมาให้
      const newSong = new Song({
        title,
        genre,
        price,
        description,
        cover_art_path: coverArtFile.location, // .location คือ URL ของไฟล์บน S3
        song_file_path: songFile.location,   // .location คือ URL ของไฟล์บน S3
        artist: req.session.user.id
      });

      await newSong.save();

      req.flash('success_msg', 'เพลงของคุณถูกอัปโหลดเรียบร้อยแล้ว!');
      res.redirect('/manage-songs');

    } catch (error) {
      console.error('Error during song upload:', error);
      req.flash('error_msg', 'เกิดข้อผิดพลาดระหว่างการอัปโหลดเพลง');
      res.redirect('/upload');
    }
  },


  /**
   * get Manage Songs page
   */
  getManageSongsPage: async (req, res) => {
    try {
      const songs = await Song.find({ artist: req.session.user.id }).sort({ createdAt: -1 });
      res.render('pages/manage-songs', {
        pageTitle: 'Manage My Songs',
        songs: songs
      });
    } catch (error) {
      console.error('Error getting manage songs page:', error);
      res.redirect('/');
    }
  },

  /**
   * get Edit Songs page
   */
  getEditSongPage: async (req, res) => {
    try {
      const { songId } = req.params;
      const song = await Song.findById(songId);

      if (!song || song.artist.toString() !== req.session.user.id) {
        req.flash('error_msg', 'You are not authorized to edit this song.');
        return res.redirect('/manage-songs');
      }

      if (song.owner) {
        req.flash('error_msg', 'You cannot delete a song that has already been sold.');
        return res.redirect('/manage-songs');
      }

      res.render('pages/edit-song', {
        pageTitle: `Edit: ${song.title}`,
        song: song
      });
    } catch (error) {
      console.error('Error getting edit song page:', error);
      res.redirect('/manage-songs');
    }
  },

  /**
   * Update Song
   */
  postUpdateSong: async (req, res) => {
    try {
      const { songId } = req.params;
      const { title, genre, price, description } = req.body;
      
      const song = await Song.findById(songId);
      if (!song || song.artist.toString() !== req.session.user.id) {
        return res.redirect('/manage-songs');
      }

      if (song.owner) {
        req.flash('error_msg', 'You cannot delete a song that has already been sold.');
        return res.redirect('/manage-songs');
      }

      await Song.findByIdAndUpdate(songId, { title, genre, price, description });

      req.flash('success_msg', 'Song updated successfully!');
      res.redirect('/manage-songs');
    } catch (error) {
      console.error('Error updating song:', error);
      res.redirect(`/songs/edit/${req.params.songId}`);
    }
  },

  /**
   * Delete Song
   */
  deleteSong: async (req, res) => {
    try {
      const { songId } = req.params;
      const song = await Song.findById(songId);

      if (!song || song.artist.toString() !== req.session.user.id) {
        return res.redirect('/manage-songs');
      }

      if (song.owner) {
        req.flash('error_msg', 'You cannot delete a song that has already been sold.');
        return res.redirect('/manage-songs');
      }

      const coverPath = path.join(__dirname, '..', 'public', song.cover_art_path);
      const songPath = path.join(__dirname, '..', 'public', song.song_file_path);

      if (fs.existsSync(coverPath)) fs.unlinkSync(coverPath);
      if (fs.existsSync(songPath)) fs.unlinkSync(songPath);
      
      await song.deleteOne();

      req.flash('success_msg', 'Song has been deleted.');
      res.redirect('/manage-songs');
    } catch (error) {
      console.error('Error deleting song:', error);
      res.redirect('/manage-songs');
    }
  }
};

module.exports = songController;
