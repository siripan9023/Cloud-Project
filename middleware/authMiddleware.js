const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  } else {
    req.flash('info_msg', 'You must be logged in to view this page.');
    res.redirect('/login');
  }
};

const isAdmin = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.role === 'admin') {
    return next();
  } else {
    req.flash('error_msg', 'Access Denied: This page is for admins only.');
    res.redirect('/');
  }
};

module.exports = {
  isAuthenticated,
  isAdmin
};
