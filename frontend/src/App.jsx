import { useState } from "react";

export default function App() {
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    try {
      setLoading(true);

      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/create-checkout-session`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: [
              { name: "Blogify Premium Plan", price: 19900, quantity: 1 }, // ₹199 => 19900 paise
              { name: "Extra Storage", price: 9900, quantity: 1 }, // ₹99
            ],
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Payment failed");

      // Stripe Checkout redirect
      window.location.href = data.url;
    } catch (err) {
      alert(err.message);
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: "sans-serif", padding: 24 }}>
      <h1>Stripe Payment Demo</h1>
      <p>Pay using Stripe Checkout.</p>

      <button onClick={handlePay} disabled={loading}>
        {loading ? "Redirecting..." : "Pay ₹298"}
      </button>
    </div>
  );
}
