require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");

// Import Models (to ensure they're registered with Mongoose)
require("./models/user");
require("./models/product");
require("./models/WorkoutPlan");
require("./models/WorkoutPlanRequest");
require("./models/Order");
require("./models/Attendance");
require("./models/Offer");
require("./models/Review");

// Import Routes
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const workoutPlanRoutes = require("./routes/workoutPlanRoutes");

//-------attendance-------//
const attendanceRoutes = require('./routes/attendanceRoute');

//------offer-------//
const offerRoutes = require("./routes/offerRoutes.js");

//-----Reviews------//
const reviewRoutes = require("./routes/reviewRoutes.js");




const app = express();

// ================== Middleware ==================
// CORS configuration
const allowedOrigins = ["http://localhost:3000", "http://localhost:5173"];

app.use(cors({
  origin: (origin, callback) => {
    // allow requests with no origin (like Postman)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
}));

// Logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}


// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Cookie parser
app.use(cookieParser());

// ================== Routes ==================
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🚀 Digital Fitness Management System Backend is running...",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/workout-plans", workoutPlanRoutes);

//-------attendance-------//
app.use('/api/attendance', attendanceRoutes);


//------Offer-------//
app.use("/api/offers", offerRoutes);

//-----Reviews------//
app.use("/api/reviews", reviewRoutes);

// ================== MongoDB Connection ==================
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });

// ================== Error Handling ==================
// 404 Route Not Found
app.use((req, res, next) => {
  res.status(404).json({ message: "Route not found" });
});

// General Error Handler
app.use((err, req, res, next) => {
  console.error("Server Error:", err.stack);
  res.status(500).json({ message: "Internal Server Error" });
});

// ================== Start Server ==================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
