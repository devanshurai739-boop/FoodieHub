import React, { useContext, useState } from "react";
import axios from "axios";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";

const Checkout = () => {
  const { url, cartItems, token, userId, getTotalCartAmount } = useContext(StoreContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    try {
      setLoading(true);

      // 🧾 1. Create order in backend
      const orderRes = await axios.post(
        url + "/api/order/place",
        {
          userId: userId, // 🔴 replace with actual userId
          items: cartItems,
          amount: getTotalCartAmount(), // 🔴 replace with total amount
          address: "User Address",
        },
        {
          headers: { token },
        }
      );

      if (!orderRes.data.success) {
        alert("Error creating order");
        return;
      }

      const { razorpayOrder, orderId } = orderRes.data;

      // 💳 2. Razorpay options
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID, 
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "My Store",
        description: "Order Payment",
        order_id: razorpayOrder.id,

        // ✅ SUCCESS HANDLER
        handler: async function (response) {
          try {
            const verifyRes = await axios.post(
              url + "/api/order/verify",
              {
                orderId, // MongoDB order ID
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              }
            );

            if (verifyRes.data.success) {
              alert("Payment Successful ✅");
              navigate("/myorders"); // ✅ redirect works
            } else {
              alert("Payment verification failed ❌");
            }
          } catch (err) {
            console.log(err);
            alert("Verification error");
          }
        },

        // ❌ Payment failed
        modal: {
          ondismiss: function () {
            alert("Payment cancelled");
          },
        },

        theme: {
          color: "#3399cc",
        },
      };

      // 🚀 3. Open Razorpay
      const rzp = new window.Razorpay(options);
      rzp.open();

      setLoading(false);
    } catch (error) {
      console.log(error);
      alert("Something went wrong");
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      <h2>Checkout Page</h2>

      <button
        onClick={handlePayment}
        disabled={loading}
        style={{
          padding: "12px 25px",
          fontSize: "16px",
          backgroundColor: "#3399cc",
          color: "#fff",
          border: "none",
          cursor: "pointer",
        }}
      >
        {loading ? "Processing..." : "Pay Now"}
      </button>
    </div>
  );
};

export default Checkout;
