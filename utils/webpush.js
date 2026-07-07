const webpush = require('web-push');
const Subscription = require('../models/Subscription');

function ensureVapid() {
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
    try {
      const keys = webpush.generateVAPIDKeys();
      process.env.VAPID_PUBLIC_KEY = keys.publicKey;
      process.env.VAPID_PRIVATE_KEY = keys.privateKey;
      console.warn('Generated VAPID keys. Add them to your .env for persistence.');
    } catch (e) {
      console.error('Failed to generate VAPID keys:', e.message);
    }
  }
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || 'mailto:admin@example.com',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

ensureVapid();

async function sendNotificationToUser(userId, payload) {
  try {
    const subs = await Subscription.find({ user: userId });
    const data = typeof payload === 'string' ? payload : JSON.stringify(payload);
    for (const s of subs) {
      const subObj = { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } };
      try {
        await webpush.sendNotification(subObj, data);
      } catch (err) {
        // If subscription is no longer valid, remove it
        if (err.statusCode === 410 || err.statusCode === 404) {
          await Subscription.deleteOne({ _id: s._id });
        } else {
          console.error('Push send error:', err.message || err);
        }
      }
    }
  } catch (e) {
    console.error('sendNotificationToUser failed:', e.message);
  }
}

function getPublicKey() {
  return process.env.VAPID_PUBLIC_KEY;
}

module.exports = { sendNotificationToUser, getPublicKey };
