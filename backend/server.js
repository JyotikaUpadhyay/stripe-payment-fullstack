require("dotenv").config();
const express = require("express");
const cors = require("cors");
const Stripe = require("stripe");

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// ✅ IMPORTANT:
// For webhook route we need raw body, so:
// - Use express.json() for normal routes
// - Use express.raw() only inside webhook route

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.send("✅ Stripe Backend Running");
});

// ✅ Create Checkout Session
app.post("/api/create-checkout-session", async (req, res) => {
  try {
    const { items } = req.body;

    // items expected format:
    // [{ name: "T-shirt", price: 49900, quantity: 1 }]
    // price is in paise for INR (₹499 => 49900 paise? NO)
    // Stripe uses smallest unit:
    // ₹499 => 49900? ❌ wrong
    // ₹499 => 49900 paise means ₹499.00 is 49900 paise? Wait:
    // 1 INR = 100 paise
    // ₹499.00 => 49900 paise ✅
    // If you want ₹499, send 49900.

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: items.map((item) => ({
        price_data: {
          currency: "inr",
          product_data: { name: item.name },
          unit_amount: item.price, // in paise
        },
        quantity: item.quantity,
      })),
      success_url: `${process.env.CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/cancel`,
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error("❌ create-checkout-session error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ✅ Webhook (Optional but recommended)
app.post(
  "/api/webhook",
  express.raw({ type: "application/json" }),
  (req, res) => {
    const sig = req.headers["stripe-signature"];

    let event;
    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error("❌ Webhook signature verify failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle events
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      console.log("✅ Payment success:", session.id);
      // TODO: mark order paid in DB if you have DB
    }

    res.json({ received: true });
  }
);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Backend running on ${PORT}`));
