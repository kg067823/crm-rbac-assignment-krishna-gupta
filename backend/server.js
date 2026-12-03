
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const leadRoutes = require("./routes/leadRoutes");
const permissionTemplateRoutes = require("./routes/permissionTemplateRoutes");
const teamRoutes = require("./routes/teamRoutes");

const app = express();

// Basic security headers
app.use(helmet());

// Hide Express technology information
app.disable("x-powered-by");

// Limit incoming JSON request size
app.use(express.json({ limit: "10kb" }));

// CORS middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Login rate limiter to prevent brute-force attacks
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Please try again later."
    }
});

app.use("/api/auth/login", loginLimiter);

// Health check route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CRM RBAC API is running"
    });
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CRM RBAC API is running"
    });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/permission-templates", permissionTemplateRoutes);
app.use("/api/team", teamRoutes);

// Handle routes that do not exist
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Global error handling middleware
app.use((err, req, res, next) => {
    console.error("Global Error:", err);

    const statusCode = err.status || err.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        message:
            process.env.NODE_ENV === "production"
                ? "Internal server error"
                : err.message || "Something went wrong"
    });
});

// Start server after database connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
