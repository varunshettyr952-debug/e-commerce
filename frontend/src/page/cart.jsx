
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Cart() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const cartKey =
    `cart_${user._id || user.id || user.email}`;

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(cartKey) || "[]"
      );
    } catch {
      return [];
    }
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(
      cartKey,
      JSON.stringify(cart)
    );
  }, [cart, cartKey]);

  // Increase product quantity
  const increaseQuantity = (id) => {
    const product = cart.find(item => item._id === id);

    if (!product) return;

    if (product.quantity >= product.stock) {
      setMessage("Maximum available stock reached.");
      return;
    }

    setCart(old => old.map(item =>
      item._id === id
        ? { ...item, quantity: item.quantity + 1 }
        : item
    ));

    setMessage("");
  };

  // Decrease product quantity
  const decreaseQuantity = (id) => {
    setCart(old => old.map(item =>
      item._id === id
        ? {
            ...item,
            quantity: Math.max(1, item.quantity - 1)
          }
        : item
    ));

    setMessage("");
  };

  // Remove product
  const removeProduct = (id) => {
    setCart(old => old.filter(
      item => item._id !== id
    ));

    setMessage("");
  };

  // Calculate total
  const subtotal = cart.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  const delivery = 0;
  const total = subtotal + delivery;

  const cartCount = cart.reduce(
    (count, item) => count + item.quantity,
    0
  );

  const formatPrice = (price) =>
    price.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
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

        <h1>🛒 Shopping Cart</h1>

        <p>
          You have {cartCount} items in your cart.
        </p>

      </div>

      {message && (
        <p className="edit-error" role="status">
          {message}
        </p>
      )}

      {cart.length === 0 ? (

        <div className="glass-card empty-cart">

          <div className="empty-cart-icon">🛒</div>

          <h2>Your cart is empty</h2>

          <p>
            Explore our products and add your favourites.
          </p>

          <button
            className="gradient-button"
            onClick={() => navigate("/dashboard")}
          >
            Start Shopping →
          </button>

        </div>

      ) : (

        <div className="cart-layout">

          <section className="cart-items">

            {cart.map(item => (

              <article
                className="glass-card cart-item"
                key={item._id}
              >

                <div className="cart-product-image">
                  {productIcons[item.name] || "📦"}
                </div>

                <div className="cart-product-details">

                  <h2>{item.name}</h2>

                  <p>{item.category}</p>

                  <strong className="cart-price">
                    {formatPrice(item.price)}
                  </strong>

                  <div className="quantity-controls">

                    <button
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        decreaseQuantity(item._id)
                      }
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        increaseQuantity(item._id)
                      }
                    >
                      +
                    </button>

                  </div>

                </div>

                <div className="cart-item-right">

                  <h3>
                    {formatPrice(
                      item.price * item.quantity
                    )}
                  </h3>

                  <button
                    className="remove-button"
                    onClick={() =>
                      removeProduct(item._id)
                    }
                  >
                    Remove
                  </button>

                </div>

              </article>

            ))}

          </section>

          <aside className="glass-card order-summary">

            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Items ({cartCount})</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <div className="summary-row">
              <span>Delivery</span>
              <strong style={{ color: "#86efac" }}>
                FREE
              </strong>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-row summary-total">
              <span>Total Amount</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <button
              className="gradient-button checkout-button"
             onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout →
            </button>

            <p className="cart-security-note">
              🔒 Payment integration coming soon
            </p>

          </aside>

        </div>

      )}

      <footer className="dashboard-footer">
        ShopSphere © {new Date().getFullYear()}
      </footer>

    </div>
  );
}
