const User = require('../models/User');
const Song = require('../models/Song');
const fs = require('fs');
const path = require('path');

const userController = {
  /**
   * Display the page for editing user profile
   */
  getProfileEditPage: async (req, res) => {
    try {
      const user = await User.findById(req.session.user.id).select('-password');
      if (!user) {
        req.flash('error_msg', 'User not found.');
        return res.redirect('/');
      }
      // --- CHANGE: Render the new beautiful profile page ---
      res.render('pages/user-profile', {
        pageTitle: 'My Profile',
        user: user
      });
    } catch (error) {
      console.error('Error getting profile page:', error);
      res.redirect('/');
    }
  },

  /**
   * Handle the logic to update user profile
   */
  postUpdateProfile: async (req, res) => {
    try {
      const { username } = req.body;
      const userId = req.session.user.id;

      const existingUser = await User.findOne({ username: username });
      if (existingUser && existingUser._id.toString() !== userId) {
        req.flash('error_msg', 'Username is already taken.');
        return res.redirect('/profile/edit');
      }

      const updatedUser = await User.findByIdAndUpdate(
        userId, 
        { username: username }, 
        { new: true }
      );
      
      req.session.user.username = updatedUser.username;

      req.flash('success_msg', 'Your profile has been updated successfully.');
      res.redirect('/profile/edit');
    } catch (error) {
      console.error('Error updating profile:', error);
      req.flash('error_msg', 'Something went wrong. Please try again.');
      res.redirect('/profile/edit');
    }
  }
};

module.exports = userController;