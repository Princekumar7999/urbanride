const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// @route   POST /api/payments/create-checkout-session
// @desc    Create Stripe Checkout Session
// @access  Public (should be protected in real app)
router.post('/create-checkout-session', async (req, res) => {
    try {
        const { amount, method, success_url, cancel_url } = req.body;

        // Stripe needs amount in cents (or smallest currency unit)
        // Ensure minimum amount (approx 50 cents)
        const amountInSmallestUnit = Math.round(Math.max(amount, 50) * 100);

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'], // Defaulting to card for simplicity
            line_items: [
                {
                    price_data: {
                        currency: method === 'amazon_pay' ? 'usd' : 'inr',
                        product_data: {
                            name: 'UrbanRide Trip',
                        },
                        unit_amount: amountInSmallestUnit,
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: success_url || 'https://urbanride-success', // Fallback
            cancel_url: cancel_url || 'https://urbanride-cancel',
        });

        res.json({ url: session.url, id: session.id });
    } catch (error) {
        console.error('Stripe Error:', error);
        console.error('Stripe Error:', error);
        res.status(500).json({ error: error.message || "Internal Server Error" });
    }
});

module.exports = router;
