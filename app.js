const express = require('express');
const path = require('path');
const session = require('express-session');
const flash = require('connect-flash');
const engine = require('ejs-mate');
require('dotenv').config();
const connectDB = require('./config/database');

// Import the Song model
const Song = require('./models/Song'); 

connectDB();

// Import Routers
const authRoutes = require('./routes/authRoutes');
const songRoutes = require('./routes/songRoutes');
const purchaseRoutes = require('./routes/purchaseRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reportRoutes = require('./routes/reportRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Set up View Engine
app.engine('ejs', engine);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 1000 * 60 * 60 * 24 }
}));
app.use(flash());

// Global variables middleware
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.info_msg = req.flash('info_msg');
  res.locals.user = req.session.user || null;
  res.locals.genres = ['Hip Hop', 'Pop', 'Electronic', 'R&B', 'Rock', 'Lo-fi'];
  next();
});

// Define Routes
app.use(authRoutes);
app.use(songRoutes);
app.use(purchaseRoutes);
app.use(adminRoutes);
app.use(reportRoutes);
app.use(userRoutes);

// Home Page Route now fetches data
app.get('/', async (req, res) => {
  try {
    const recentSongs = await Song.find({ owner: null })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('artist', 'username');

    res.render('pages/index', {
      pageTitle: 'Welcome to SoundSpace',
      songs: recentSongs,
    });
  } catch (error) {
    console.error("Error fetching data for homepage:", error);
    res.render('pages/index', {
      pageTitle: 'Welcome to SoundSpace',
      songs: [],
    });
  }
});

// Start the Server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
