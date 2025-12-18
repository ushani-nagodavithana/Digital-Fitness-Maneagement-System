require("dotenv").config();
const mongoose = require("mongoose");

// Import Models
require("./models/user");
require("./models/product");
require("./models/WorkoutPlan");
require("./models/WorkoutPlanRequest");
require("./models/Order");
require("./models/Attendance");
require("./models/Offer");
require("./models/Review");

console.log("Models loaded");

// Try to get the WorkoutPlanRequest model
const WorkoutPlanRequest = require("./models/WorkoutPlanRequest");
console.log("WorkoutPlanRequest:", WorkoutPlanRequest);
console.log("WorkoutPlanRequest.find:", WorkoutPlanRequest.find);

mongoose.connect(process.env.MONGO_URI).then(() => {
  console.log("Connected to MongoDB");
  console.log("Mongoose models:", Object.keys(mongoose.models));
  
  // Try to use the model
  WorkoutPlanRequest.countDocuments().then(count => {
    console.log("WorkoutPlanRequest count:", count);
    process.exit(0);
  }).catch(err => {
    console.error("Error counting:", err);
    process.exit(1);
  });
}).catch(err => {
  console.error("MongoDB connection error:", err);
  process.exit(1);
});
