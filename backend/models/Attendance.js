const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    memberId: { type: String, required: true }, // Store scanned member ID
    scanTime: { type: Date, default: Date.now } // Timestamp of scan
});

module.exports = mongoose.model('Attendance', attendanceSchema);

{/*const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    checkedInAt: { type: Date, default: Date.now, index: true },
    checkedOutAt: { type: Date },
    method: { type: String, enum: ["qr", "manual", "rfid", "other"], default: "manual" },
    source: { type: String, default: "gym" },
    notes: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

attendanceSchema.index({ user: 1, checkedInAt: -1 });

module.exports = mongoose.model("Attendance", attendanceSchema); */}
