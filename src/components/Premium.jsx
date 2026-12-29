import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useEffect, useState } from "react";

const Premium = () => {
  const [isUserPremium, setIsUserPremium] = useState(false);
  const [checkingPremium, setCheckingPremium] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState("");
  const [error, setError] = useState("");

  const verifyPremiumUser = async () => {
    try {
      const res = await axios.get(BASE_URL + "/premium/verify", {
        withCredentials: true,
      });
      setIsUserPremium(Boolean(res.data.isPremium));
      setError("");
    } catch (requestError) {
      console.error(requestError);
      setError(requestError?.response?.data?.message || "We couldn't verify your membership. Please try again.");
    } finally {
      setCheckingPremium(false);
    }
  };

  useEffect(() => {
    verifyPremiumUser();
  }, []);

  const handleBuyClick = async (type) => {
    setPaymentLoading(type);
    setError("");
    try {
      const order = await axios.post(
        BASE_URL + "/payment/create",
        {
          membershipType: type,
        },
        { withCredentials: true },
      );

      const { amount, keyId, currency, notes, orderId } = order.data;

      const options = {
        key: keyId,
        amount,
        currency,
        name: "devMeet",
        description: "Connect to other developer",
        image: "https://example.com/your_logo",
        order_id: orderId,
        prefill: {
          name: notes.firstName + " " + notes.lastName,
          email: notes.emailId,
          contact: "+919876543210",
        },
        notes: {
          address: "Razorpay Corporate Office",
        },
        theme: {
          color: "#3399cc",
        },
        handler: verifyPremiumUser,
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (requestError) {
      console.error(requestError);
      setError(requestError?.response?.data?.message || "We couldn't start checkout. Please try again.");
    } finally {
      setPaymentLoading("");
    }
  };

  if (checkingPremium) {
    return (
      <section className="page-section full-page-loader" aria-label="Checking membership">
        <span className="loader-ring" />
      </section>
    );
  }

  if (isUserPremium) {
    return (
      <section className="page-section premium-success">
        <span className="empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
          </svg>
        </span>
        <h1 className="page-title">You’re already Premium</h1>
        <p className="page-description">Enjoy your premium experience on DevMeet.</p>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="premium-intro">
        <p className="eyebrow">Make more meaningful connections</p>
        <h1 className="page-title">A little more room to grow</h1>
        <p className="page-description">Choose the membership that fits the way you want to build your network.</p>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="pricing-grid">
        <article className="surface-card pricing-card">
          <h2 className="pricing-name">Silver</h2>
          <p className="pricing-description">For growing your network.</p>
          <p className="pricing-amount">₹199 <span>/ month</span></p>
          <ul className="pricing-features">
            <li><span className="pricing-check">✓</span> Chat with other developers</li>
            <li><span className="pricing-check">✓</span> 100 connection requests per day</li>
            <li><span className="pricing-check">✓</span> Blue Tick</li>
          </ul>
          <button
            type="button"
            className="btn-secondary pricing-action"
            onClick={() => handleBuyClick("silver")}
            disabled={Boolean(paymentLoading)}
          >
            {paymentLoading === "silver" ? <><span className="spinner" /> Opening checkout</> : "Choose Silver"}
          </button>
        </article>
        <article className="surface-card pricing-card featured">
          <span className="pricing-badge">Recommended</span>
          <h2 className="pricing-name">Gold</h2>
          <p className="pricing-description">For the complete experience.</p>
          <p className="pricing-amount">₹399 <span>/ month</span></p>
          <ul className="pricing-features">
            <li><span className="pricing-check">✓</span> All Silver benefits</li>
            <li><span className="pricing-check">✓</span> All event access</li>
            <li><span className="pricing-check">✓</span> Unlimited connection requests</li>
            <li><span className="pricing-check">✓</span> Advanced matchmaking</li>
            <li><span className="pricing-check">✓</span> Special premium perks</li>
          </ul>
          <button
            type="button"
            className="btn-primary pricing-action"
            onClick={() => handleBuyClick("gold")}
            disabled={Boolean(paymentLoading)}
          >
            {paymentLoading === "gold" ? <><span className="spinner" /> Opening checkout</> : "Choose Gold"}
          </button>
        </article>
      </div>
      <p className="payment-note">Secure payments powered by Razorpay.</p>
    </section>
  );
};

export default Premium;
