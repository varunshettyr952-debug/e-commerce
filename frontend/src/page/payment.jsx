
import { useState, useRef } from "react";
import {
  useNavigate,
  useLocation
} from "react-router-dom";

export default function Payment() {
  const navigate = useNavigate();
  const location = useLocation();

  const address = location.state?.address;

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const userId = user._id || user.id || user.email;
  const cartKey = `cart_${userId}`;

  const cart = JSON.parse(
    localStorage.getItem(cartKey) || "[]"
  );

  const [method, setMethod] = useState("cod");
  const [processing, setProcessing] = useState(false);
  const [savedOrder, setSavedOrder] = useState(null);
  const [error, setError] = useState("");

  const submitting = useRef(false);

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const formatPrice = (amount) =>
    amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR"
    });

  // SAVE ORDER IN MONGODB

  const handlePayment = async () => {
    if (
      submitting.current ||
      !address ||
      cart.length === 0
    ) {
      return;
    }

    submitting.current = true;
    setProcessing(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/", { replace: true });
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/orders",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            items: cart.map(item => ({
              productId: item._id,
              quantity: item.quantity
            })),

            address: address,
            paymentMethod: method
          })
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/", { replace: true });
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to place order"
        );
      }

      if (!data.order?._id) {
        throw new Error(
          "Order confirmation was not received"
        );
      }

      // CLEAR CART AFTER SUCCESSFUL ORDER

      localStorage.removeItem(cartKey);

      // SAVE ORDER RESPONSE

      setSavedOrder(data.order);

      console.log("Order saved:", data.order);

    } catch (err) {
      console.error("Order error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to backend. Check if server is running."
          : err.message
      );

    } finally {
      setProcessing(false);
      submitting.current = false;
    }
  };

  // ORDER SUCCESS PAGE

  if (savedOrder) {
    return (
      <div className="shop-page">

        <div className="glass-card payment-success">

          <div className="success-icon">✓</div>

          <h1>Order Placed Successfully!</h1>

          <p>
            Thank you for shopping with ShopSphere.
          </p>

          <p>Your Order ID</p>

          <strong
            style={{
              color: "#c4b5fd",
              overflowWrap: "anywhere"
            }}
          >
            {savedOrder._id}
          </strong>

          <h2>
            {formatPrice(savedOrder.totalAmount)}
          </h2>

          <p>
            Payment Method:{" "}
            {savedOrder.paymentMethod === "cod"
              ? "Cash on Delivery"
              : savedOrder.paymentMethod.toUpperCase()}
          </p>

          <p>
            Payment Status: {savedOrder.paymentStatus}
          </p>

          <p>
            Order Status: {savedOrder.orderStatus}
          </p>

          <p style={{ color: "#86efac" }}>
            ✓ Order saved in database
          </p>

          <p style={{ color: "#86efac" }}>
            ✓ Shopping cart cleared
          </p>

          <p>
            This is a demonstration order.
            No real money has been charged.
          </p>

          <button
            className="gradient-button"
            onClick={() => navigate("/orders")}
          >
            📦 View My Orders
          </button>

          <br />

          <button
            className="shop-nav-button"
            onClick={() => navigate("/dashboard")}
          >
            Continue Shopping →
          </button>

        </div>

      </div>
    );
  }

  // EMPTY CART OR MISSING ADDRESS

  if (!address || cart.length === 0) {
    return (
      <div className="shop-page">

        <div className="glass-card empty-cart">

          <h2>Complete checkout first</h2>

          <button
            className="gradient-button"
            onClick={() => navigate("/cart")}
          >
            Back to Cart
          </button>

        </div>

      </div>
    );
  }

  // PAYMENT PAGE

  return (
    <div className="shop-page">

      <header className="shop-navbar">

        <div className="shop-brand">
          <div className="brand-icon">S</div>
          <h2>ShopSphere</h2>
        </div>

        <button
          className="shop-nav-button"
          onClick={() => navigate("/checkout")}
          disabled={processing}
        >
          ← Back to Checkout
        </button>

      </header>

      <div className="checkout-steps">

        <span>✓ Cart</span>
        <span>✓ Delivery</span>

        <span className="active-step">
          ③ Payment
        </span>

      </div>

      <h1 className="checkout-title">
        Payment
      </h1>

      <div className="cart-layout">

        <section className="glass-card checkout-form">

          <h2>Select Payment Method</h2>

          {[
            {
              value: "cod",
              icon: "💵",
              title: "Cash on Delivery",
              description: "Pay when your order arrives"
            },
            {
              value: "upi",
              icon: "📱",
              title: "UPI Payment — Demo",
              description: "Simulated UPI payment"
            },
            {
              value: "card",
              icon: "💳",
              title: "Credit / Debit Card — Demo",
              description: "Simulated card payment"
            }
          ].map(option => (

            <label
              key={option.value}
              className={
                method === option.value
                  ? "payment-option selected-payment"
                  : "payment-option"
              }
            >

              <input
                type="radio"
                name="payment"
                value={option.value}
                checked={method === option.value}
                onChange={() => setMethod(option.value)}
                disabled={processing}
              />

              <span className="payment-icon">
                {option.icon}
              </span>

              <div>
                <strong>{option.title}</strong>
                <p>{option.description}</p>
              </div>

            </label>

          ))}

          {error && (
            <p className="edit-error" role="alert">
              {error}
            </p>
          )}

          <div className="payment-notice">
            This is a demo payment system.
            Orders are saved in MongoDB,
            but no real money will be charged.
          </div>

          <button
            className="gradient-button"
            onClick={handlePayment}
            disabled={processing}
          >
            {processing
              ? "Saving Order..."
              : method === "cod"
                ? "Place Demo Order"
                : `Simulate Payment ${formatPrice(total)}`
            }
          </button>

        </section>

        <aside className="glass-card order-summary">

          <h2>Delivery Details</h2>

          <p>{address.name}</p>
          <p>{address.phone}</p>
          <p>{address.street}</p>

          <p>
            {address.city}, {address.state}
          </p>

          <p>{address.pincode}</p>

          <div className="summary-divider"></div>

          <h2>Payment Summary</h2>

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          <div className="summary-row">

            <span>Delivery</span>

            <strong style={{ color: "#86efac" }}>
              FREE
            </strong>

          </div>

          <div className="summary-divider"></div>

          <div className="summary-row summary-total">

            <span>Estimated Total</span>

            <strong>{formatPrice(total)}</strong>

          </div>

        </aside>

      </div>

    </div>
  );
}
