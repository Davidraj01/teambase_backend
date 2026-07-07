const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type:    { type: String, enum: ["message","task"], required: true },
  title:   { type: String, required: true },
  body:    { type: String, default: "" },
  refId:   { type: mongoose.Schema.Types.ObjectId, default: null },
  teamId:  { type: String, default: null },
  read:    { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("Notification", notificationSchema);
