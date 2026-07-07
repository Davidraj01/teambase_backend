const express = require('express');
const Subscription = require('../models/Subscription');
const { protect } = require('../middleware/auth');
const webpush = require('../utils/webpush');

const router = express.Router();

// GET public VAPID key
router.get('/vapidPublicKey', (req, res) => {
  try { res.json({ key: webpush.getPublicKey() }); } catch (e) { res.json({ key: null }); }
});

// Subscribe endpoint — stores subscription for current user
router.post('/subscribe', protect, async (req, res) => {
  try {
    const sub = req.body;
    if (!sub || !sub.endpoint) return res.status(400).json({ message: 'Invalid subscription.' });
    await Subscription.findOneAndUpdate(
      { endpoint: sub.endpoint },
      { user: req.user._id, endpoint: sub.endpoint, keys: sub.keys },
      { upsert: true, new: true }
    );
    res.json({ message: 'Subscribed' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
