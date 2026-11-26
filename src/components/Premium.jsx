import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useEffect, useState } from "react";

const Premium = () => {
  const [isUserPremium, setIsUserPremium] = useState(false);

  useEffect(() => {
    verifyPremiumUser();
  }, []);

  const verifyPremiumUser = async () => {
    const res = await axios.get(BASE_URL + "/premium/verify", {
      withCredentials: true,
    });

    if (res.data.isPremium) {
      setIsUserPremium(true);
    }
  };

  const handleByClick = async (type) => {
    const order = await axios.post(
      BASE_URL + "/payment/create",
      {
        membershipType: type,
      },
      { withCredentials: true },
    );

    const { amount, keyId, currency, notes, orderId } = order.data;

    var options = {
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
  };

  return isUserPremium ? (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-4xl text-amber-500 mb-4">✦</div>
        <h2 className="text-2xl font-semibold mb-2">You're already Premium</h2>
        <p className="text-base-content/60 text-sm">
          Enjoy your premium experience on DevMeet.
        </p>
      </div>
    </div>
  ) : (
    <div className="min-h-[80vh] px-5 py-16 ">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-14">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Choose your plan
          </h1>
          <p className="text-base-content/60 mt-3 text-sm">
            Simple plans for better connections.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="border border-base-400 rounded-2xl p-8">
            <h2 className="text-xl font-semibold">Silver</h2>
            <p className="text-sm text-base-content/60 mt-2">
              For growing your network.
            </p>

            <div className="mt-7 mb-8">
              <span className="text-4xl font-semibold">₹199</span>
              <span className="text-sm text-base-content/50"> / month</span>
            </div>

            <div className="border-t border-base-300 pt-6">
              <ul className="space-y-4 text-sm text-base-content/75">
                <li>✓ Chat with other developers</li>
                <li>✓ 100 connection requests per day</li>
                <li>✓ Blue Tick</li>
              </ul>
            </div>

            <button
              onClick={() => handleByClick("silver")}
              className="btn btn-outline w-full mt-9 rounded-xl"
            >
              Choose Silver
            </button>
          </div>

          <div className="border border-amber-500 rounded-2xl p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Gold</h2>
              <span className="text-xs font-medium text-amber-500">
                Recommended
              </span>
            </div>

            <p className="text-sm text-base-content/60 mt-2">
              For the complete experience.
            </p>

            <div className="mt-7 mb-8">
              <span className="text-4xl font-semibold">₹399</span>
              <span className="text-sm text-base-content/50"> / month</span>
            </div>

            <div className="border-t border-base-300 pt-6">
              <ul className="space-y-4 text-sm text-base-content/75">
                <li>✓ All Silver benefits</li>
                <li>✓ All event access</li>
                <li>✓ Unlimited connection requests</li>
                <li>✓ Advanced matchmaking</li>
                <li>✓ Special premium perks</li>
              </ul>
            </div>

            <button
              onClick={() => handleByClick("gold")}
              className="btn w-full mt-9 rounded-xl bg-amber-500 hover:bg-amber-400 text-black border-none"
            >
              Choose Gold
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-base-content/50 mt-10">
          Secure payments powered by Razorpay.
        </p>
      </div>
    </div>
  );
};

export default Premium;
