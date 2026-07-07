const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  endpoint: { type: String, required: true },
  keys: {
    p256dh: { type: String },
    auth:   { type: String }
  }
}, { timestamps: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);
