const express = require('express');
const router = express.Router();
const c = require('../controllers/dashboardController');

const requireLogin = (req, res, next) => {
  if (!req.session.user) { req.flash('error', 'Please login first'); return res.redirect('/login'); }
  next();
};

router.get('/login', c.getLogin);
router.post('/login', c.postLogin);
router.get('/register', c.getRegister);
router.post('/register', c.postRegister);
router.get('/logout', c.logout);

router.get('/', requireLogin, (req, res) => res.redirect('/dashboard'));
router.get('/dashboard', requireLogin, c.getDashboard);
router.get('/alumni', requireLogin, c.getAlumni);
router.get('/trends', requireLogin, c.getTrends);
router.get('/bidding', requireLogin, c.getBidding);
router.post('/bidding/place', requireLogin, c.placeBid);
router.post('/bidding/update', requireLogin, c.updateBid);
router.post('/bidding/cancel', requireLogin, c.cancelBid);

module.exports = router;
