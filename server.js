const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const connectDB = require("./config/db");

const adminRoutes = require("./routes/adminRoutes");

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB
connectDB();

// Auth Routes
const authRoutes = require("./routes/authroutes");
app.use("/api/auth", authRoutes);

const labelRoutes = require("./routes/labelroutes");
const reminderRoutes = require("./routes/reminderRoutes");

app.use("/api/labels", labelRoutes);
app.use("/api/reminders", reminderRoutes);

// Public folder
app.use(express.static(path.join(__dirname, "dist")));
app.use("/assets", express.static(path.join(__dirname, "assets")));
app.use(express.static(path.join(__dirname, "public")));

// User folder
app.use("/user", express.static(path.join(__dirname, "user")));

// admin folder
app.use("/admin", express.static(path.join(__dirname, "admin")));
app.use("/admin", adminRoutes);

// Home
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"));
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});