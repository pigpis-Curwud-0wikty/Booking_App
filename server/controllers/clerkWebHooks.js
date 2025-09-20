const User = require("../models/User.js");
const { Webhook, WebhookVerificationError } = require("svix");

const clerkWebhook = async (req, res) => {
    try {
        // Create a Svix instance with clerk webhook secret
        const webhook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

        // Handle Headers webhook events
        const headers = {
            "svix-id": req.headers["svix-id"],
            "svix-signature": req.headers["svix-signature"],
            "svix-timestamp": req.headers["svix-timestamp"],
        }

        // Log headers for debugging
        console.log('Received webhook headers:', headers);

        // Verify the webhook
        await webhook.verify(JSON.stringify(req.body), headers);

        // Parse the payload
        const { data, type } = req.body;

        console.log('Webhook type:', type); // Add logging for event type

        // Safely construct user data with fallbacks
        const userData = {
            _id: data.id,
            userName: data.first_name + " " + data.last_name,
            email: data.email_addresses[0].email_address,
            image: data.image_url,
        }

        // Switch Cases For different Events
        switch (type) {
            case "user.created":
                await User.create(userData);
                break;
            case "user.updated":
                await User.findByIdAndUpdate(data.id, userData);
                break;
            case "user.deleted":
                await User.findByIdAndDelete(data.id);
                break;
            default:
                console.log("Unhandled event type", type);
                break;
        }

        res.status(200).json({ success: true, message: "Webhook received and processed" });
        console.log('Webhook processed successfully');

    } catch (err) {
        console.error('Webhook error:', err);
        if (err instanceof WebhookVerificationError) {
            return res.status(400).json({ success: false, error: "Invalid webhook signature" });
        }
        return res.status(500).json({ success: false, error: err.message || "Internal server error" });
    }
}

module.exports = clerkWebhook;





