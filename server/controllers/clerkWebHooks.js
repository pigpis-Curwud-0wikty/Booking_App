const User = require("../models/User");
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

        // Verfiying Headers 
        await webhook.verify(JSON.stringify(req.body), headers);

        // Getting Data from Request Body
        const { data, type } = req.body;

        const userData = {
            _id: data.id,
            email: data.email_addresses[0].email_address,
            userName: data.first_name + " " + data.last_name,
            image: data.image_url,
        }
        // Switch Cases Fro different Event
        switch (type) {
            case "user.created":
                await User.create(userData);
                break;
            case "user.updated":
                await User.findByIdAndUpdate(userData._id, userData);
                break;
            case "user.deleted":
                await User.findByIdAndDelete(userData._id);
                break;
            default:
                console.log("Unhandled event type", type);
                break;
        }
        res.status(200).json({ success: true, message: "Webhook received and processed" });

    } catch (err) {
        if (err instanceof WebhookVerificationError) {
            return res.status(400).json({ success: false , error: "Invalid webhook signature" });
        }
        throw err;
    }
}

module.exports = { clerkWebhook };





