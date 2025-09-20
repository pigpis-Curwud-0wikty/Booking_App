const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db.js");
const { clerkMiddleware } = require("@clerk/express");
const clerkWebhook = require("./controllers/clerkWebHooks.js");

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Security and middleware setup
app.use(cors());

// JSON parsing for other routes
app.use(express.json());

app.use(clerkMiddleware()); // Enable Clerk Middleware

// Routes
app.use("/api/clerk", clerkWebhook); // Webhook endpoint

app.get("/", (req, res) => {
    res.send("API is Working");
});

const PORT = process.env.PORT;

app.listen(PORT, () => {
    console.log(`Server is running on port http://localhost:${PORT}`);
});





