const User = require('../models/User');

const authController = {
  /**
   * REGISTER
   */
  getRegisterPage: (req, res) => {
    res.render('pages/register', { pageTitle: 'Register' });
  },
  postRegister: async (req, res) => {
    try {
      const { username, email, password } = req.body;
      const userExists = await User.findOne({ email });

      if (userExists) {
        req.flash('error_msg', 'An account with this email already exists.');
        return res.redirect('/register');
      }

      const user = new User({
        username,
        email,
        password
      });

      await user.save();
      req.flash('success_msg', 'You are now registered and can log in!');
      res.redirect('/login');
    } catch (error) {
      console.error('Error during registration:', error);
      req.flash('error_msg', 'Something went wrong. Please try again.');
      res.redirect('/register');
    }
  },

  /**
   * LOGIN
   */
  getLoginPage: (req, res) => {
    res.render('pages/login', { pageTitle: 'Login' });
  },
  postLogin: async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });

      if (!user) {
        req.flash('error_msg', 'Invalid email or password.');
        return res.redirect('/login');
      }

      const isMatch = await user.matchPassword(password);

      if (!isMatch) {
        req.flash('error_msg', 'Invalid email or password.');
        return res.redirect('/login');
      }

      req.session.user = {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      };

      req.flash('success_msg', 'You are now logged in!');
      res.redirect('/');
    } catch (error) {
      console.error('Error during login:', error);
      res.redirect('/login');
    }
  },

  /**
   * LOGOUT
   */
  logout: (req, res) => {
    req.session.destroy(err => {
      if (err) {
        console.error('Error destroying session:', err);
        return res.redirect('/');
      }
      res.clearCookie('connect.sid');
      res.redirect('/');
    });
  }
};

module.exports = authController;
