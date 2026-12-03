
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Orders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/orders",
          {
            headers: {
              Authorization:
                `Bearer ${localStorage.getItem("token")}`
            }
          }
        );

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/", { replace: true });
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Unable to load orders"
          );
        }

        setOrders(data);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  const formatPrice = price =>
    price.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR"
    });

  const productIcons = {
    "Wireless Headphones": "🎧",
    "Smart Watch": "⌚",
    "Running Shoes": "👟",
    "Travel Backpack": "🎒",
    "Gaming Keyboard": "⌨️",
    "Wireless Mouse": "🖱️",
    "Cotton T-Shirt": "👕",
    "Stylish Sunglasses": "🕶️"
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
          onClick={() => navigate("/dashboard")}
        >
          ← Continue Shopping
        </button>

      </header>

      <div className="cart-heading">
        <h1>📦 My Orders</h1>
        <p>View and track your previous purchases.</p>
      </div>

      {loading && <p>Loading orders...</p>}

      {error && (
        <p className="edit-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="glass-card empty-cart">

          <div className="empty-cart-icon">📦</div>

          <h2>No orders yet</h2>

          <p>Your purchases will appear here.</p>

          <button
            className="gradient-button"
            onClick={() => navigate("/dashboard")}
          >
            Start Shopping →
          </button>

        </div>
      )}

      <div className="orders-list">

        {orders.map(order => (

          <article
            className="glass-card order-card"
            key={order._id}
          >

            <div className="order-header">

              <div>
                <h3>
                  Order #{order._id.slice(-8).toUpperCase()}
                </h3>

                <p>
                  {new Date(order.createdAt)
                    .toLocaleString("en-IN")}
                </p>
              </div>

              <span
                className={`order-status status-${order.orderStatus.toLowerCase()}`}
              >
                {order.orderStatus}
              </span>

            </div>

            <div className="summary-divider"></div>

            {order.items.map(item => (

              <div
                className="order-product"
                key={item._id}
              >

                <span className="order-product-icon">
                  {productIcons[item.name] || "📦"}
                </span>

                <div className="order-product-name">

                  <h3>{item.name}</h3>

                  <p>Quantity: {item.quantity}</p>

                  <p>
                    Unit Price: {formatPrice(item.price)}
                  </p>

                </div>

                <strong>
                  {formatPrice(
                    item.price * item.quantity
                  )}
                </strong>

              </div>

            ))}

            <div className="summary-divider"></div>

            <h3>Delivery Address</h3>

            <div className="order-address">
              <p>{order.address.name}</p>
              <p>{order.address.phone}</p>
              <p>{order.address.street}</p>
              <p>
                {order.address.city}, {order.address.state}
              </p>
              <p>{order.address.pincode}</p>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-row">

              <span>Payment Method</span>

              <strong>
                {order.paymentMethod === "cod"
                  ? "Cash on Delivery"
                  : order.paymentMethod.toUpperCase()}
              </strong>

            </div>

            <div className="summary-row">
              <span>Payment Status</span>
              <strong>{order.paymentStatus}</strong>
            </div>

            <div className="summary-row">
              <span>Delivery Charges</span>
              <strong style={{ color: "#86efac" }}>
                FREE
              </strong>
            </div>

            <div className="summary-row">
              <span>Order Type</span>
              <strong>
                {order.isDemo ? "Demo Order" : "Order"}
              </strong>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-row summary-total">

              <span>Total Amount</span>

              <strong>
                {formatPrice(order.totalAmount)}
              </strong>

            </div>

          </article>

        ))}

      </div>

      <footer className="dashboard-footer">
        ShopSphere © {new Date().getFullYear()}
      </footer>

    </div>
  );
}
