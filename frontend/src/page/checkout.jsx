
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Checkout() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const userId = user._id || user.id || user.email;
  const cartKey = `cart_${userId}`;

  const cart = JSON.parse(
    localStorage.getItem(cartKey) || "[]"
  );

  const [address, setAddress] = useState({
    name: user.name || "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: ""
  });

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleChange = (e) => {
    setAddress({
      ...address,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      navigate("/cart");
      return;
    }

    navigate("/payment", {
      state: { address }
    });
  };

  return (
    <div className="shop-page">

      <header className="shop-navbar">
        <div className="shop-brand">
          <div className="brand-icon">S</div>
          <h2>ShopSphere</h2>
        </div>

        <button
          className="shop-nav-button"
          onClick={() => navigate("/cart")}
        >
          ← Back to Cart
        </button>
      </header>

      <div className="checkout-steps">
        <span>✓ Cart</span>
        <span className="active-step">② Delivery</span>
        <span>③ Payment</span>
      </div>

      <h1 className="checkout-title">Checkout</h1>

      <div className="cart-layout">

        <form
          className="glass-card checkout-form"
          onSubmit={handleSubmit}
        >

          <h2>Delivery Address</h2>

          <label>Full Name</label>
          <input
            className="glass-input"
            name="name"
            value={address.name}
            onChange={handleChange}
            placeholder="Enter full name"
            required
          />

          <label>Phone Number</label>
          <input
            className="glass-input"
            type="tel"
            name="phone"
            value={address.phone}
            onChange={handleChange}
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            placeholder="10-digit mobile number"
            required
          />

          <label>Street Address</label>
          <textarea
            className="glass-input"
            name="street"
            value={address.street}
            onChange={handleChange}
            placeholder="House number, street and area"
            rows={3}
            required
          />

          <div className="checkout-fields">

            <div>
              <label>City</label>
              <input
                className="glass-input"
                name="city"
                value={address.city}
                onChange={handleChange}
                placeholder="City"
                required
              />
            </div>

            <div>
              <label>PIN Code</label>
              <input
                className="glass-input"
                name="pincode"
                value={address.pincode}
                onChange={handleChange}
                pattern="[1-9][0-9]{5}"
                maxLength={6}
                inputMode="numeric"
                placeholder="6-digit PIN code"
                required
              />
            </div>

          </div>

          <label>State</label>
          <input
            className="glass-input"
            name="state"
            value={address.state}
            onChange={handleChange}
            placeholder="State"
            required
          />

          <button
            className="gradient-button"
            type="submit"
            disabled={cart.length === 0}
          >
            Continue to Payment →
          </button>

        </form>

        <aside className="glass-card order-summary">

          <h2>Order Summary</h2>

          {cart.map(item => (
            <div
              className="summary-row"
              key={item._id}
            >
              <span>
                {item.name} × {item.quantity}
              </span>

              <strong>
                ₹{(item.price * item.quantity)
                  .toLocaleString("en-IN")}
              </strong>
            </div>
          ))}

          <div className="summary-row">
            <span>Delivery</span>
            <strong style={{ color: "#86efac" }}>
              FREE
            </strong>
          </div>

          <div className="summary-divider"></div>

          <div className="summary-row summary-total">
            <span>Total Amount</span>
            <strong>
              ₹{total.toLocaleString("en-IN")}
            </strong>
          </div>

        </aside>

      </div>

    </div>
  );
}
