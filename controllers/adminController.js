const User = require('../models/User');
const Song = require('../models/Song');
const Report = require('../models/Report');
const fs = require('fs');
const path = require('path');

const adminController = {
  /**
   * Display the admin dashboard with stats.
   */
  getDashboard: async (req, res) => {
    try {
      const [userCount, songCount] = await Promise.all([
        User.countDocuments(),
        Song.countDocuments()
      ]);
      res.render('pages/admin/dashboard', {
        pageTitle: 'Admin Dashboard',
        userCount,
        songCount
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      req.flash('error_msg', 'Could not load admin dashboard.');
      res.redirect('/');
    }
  },

  /**
   * Display the user management page.
   */
  getUsersPage: async (req, res) => {
    try {
      const users = await User.find().sort({ createdAt: -1 });
      res.render('pages/admin/manage-users', {
        pageTitle: 'Manage Users',
        users: users
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      req.flash('error_msg', 'Could not load user list.');
      res.redirect('/admin/dashboard');
    }
  },

  /**
   * Display the song management page.
   */
  getSongsPage: async (req, res) => {
    try {
      const songs = await Song.find().populate('artist', 'username').sort({ createdAt: -1 });
      res.render('pages/admin/manage-songs', {
        pageTitle: 'Manage Songs',
        songs: songs
      });
    } catch (error) {
      console.error('Error fetching songs:', error);
      req.flash('error_msg', 'Could not load song list.');
      res.redirect('/admin/dashboard');
    }
  },

  /**
   * Display the report page.
   */
  getReportsPage: async (req, res) => {
    try {
      const reports = await Report.find({ status: 'pending' })
        .populate('song', 'title')
        .populate('reporter', 'username')
        .sort({ createdAt: 'desc' });

      res.render('pages/admin/manage-reports', {
        pageTitle: 'Manage Reports',
        reports: reports
      });
    } catch (error) {
      console.error('Error fetching reports:', error);
      req.flash('error_msg', 'Could not load reports page.');
      res.redirect('/admin/dashboard');
    }
  },

  /**
   * Admin action to resolve a report
   */
  resolveReport: async (req, res) => {
    try {
      const { reportId } = req.params;
      await Report.findByIdAndUpdate(reportId, { status: 'resolved' });
      req.flash('success_msg', 'Report has been marked as resolved.');
      res.redirect('/admin/reports');
    } catch (error) {
      console.error('Error resolving report:', error);
      req.flash('error_msg', 'Could not resolve report.');
      res.redirect('/admin/reports');
    }
  },

  /**
   * Admin action to delete any song.
   */
  deleteSong: async (req, res) => {
    try {
      const { songId } = req.params;
      const song = await Song.findById(songId);

      if (!song) {
        req.flash('error_msg', 'Song not found.');
        return res.redirect('/admin/songs');
      }
      
      const coverPath = path.join(__dirname, '..', 'public', song.cover_art_path);
      const songPath = path.join(__dirname, '..', 'public', song.song_file_path);

      if (fs.existsSync(coverPath)) fs.unlinkSync(coverPath);
      if (fs.existsSync(songPath)) fs.unlinkSync(songPath);
      
      await Report.deleteMany({ song: songId });
      
      await song.deleteOne();

      req.flash('success_msg', 'Song and all associated reports have been deleted.');
      res.redirect('/admin/songs');
    } catch (error) {
      console.error('Admin error deleting song:', error);
      req.flash('error_msg', 'An error occurred while deleting the song.');
      res.redirect('/admin/songs');
    }
  },

  /**
   * Admin action to delete a user.
   */
  deleteUser: async (req, res) => {
    try {
      const { userId } = req.params;

      // --- ป้องกันไม่ให้ Admin ลบบัญชีตัวเอง ---
      if (userId === req.session.user.id) {
        req.flash('error_msg', 'You cannot delete your own account from the admin panel.');
        return res.redirect('/admin/users');
      }

      const songs = await Song.find({ artist: userId });

      for (const song of songs) {
        const coverPath = path.join(__dirname, '..', 'public', song.cover_art_path);
        const songPath = path.join(__dirname, '..', 'public', song.song_file_path);
        if (fs.existsSync(coverPath)) fs.unlinkSync(coverPath);
        if (fs.existsSync(songPath)) fs.unlinkSync(songPath);
        
        await Report.deleteMany({ song: song._id });
      }

      await Song.deleteMany({ artist: userId });

      await User.findByIdAndDelete(userId);

      req.flash('success_msg', 'User and all their associated data have been permanently deleted.');
      res.redirect('/admin/users');

    } catch (error) {
      console.error('Admin error deleting user:', error);
      req.flash('error_msg', 'An error occurred while deleting the user.');
      res.redirect('/admin/users');
    }
  }
};

module.exports = adminController;
