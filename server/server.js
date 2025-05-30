const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const { clerkMiddleware } = require("@clerk/express");
const { clerkWebhook } = require("./controllers/clerkWebHooks");
dotenv.config();
connectDB();

const app = express();

app.use(cors()); // Enable Cross-Origin Resource Sharing

app.use(clerkMiddleware()); //Enable Clerk Middleware
app.use(express.json()); //Enable JSON Middleware

// API to listen to Clerk Webhook Events
app.use("/api/clerk", clerkWebhook);


app.get("/", (req, res) => {
    res.send("API is Working");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port http://localhost:${PORT}`);
});





