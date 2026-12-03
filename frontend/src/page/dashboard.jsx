
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const cartKey = `cart_${user._id || user.id || user.email}`;

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(cartKey) || "[]"
      );
    } catch {
      return [];
    }
  });

  // Fetch products from MongoDB through API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/products"
        );

        if (!response.ok) {
          throw new Error("Unable to load products");
        }

        const data = await response.json();
        setProducts(data);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Save cart in browser storage
  useEffect(() => {
    localStorage.setItem(
      cartKey,
      JSON.stringify(cart)
    );
  }, [cart, cartKey]);

  const addToCart = (product) => {
    const existing = cart.find(
      item => item._id === product._id
    );

    if ((existing?.quantity || 0) >= product.stock) {
      setMessage("Maximum available stock reached.");
      return;
    }

    if (existing) {
      setCart(cart.map(item =>
        item._id === product._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([
        ...cart,
        { ...product, quantity: 1 }
      ]);
    }

    setMessage(`${product.name} added to cart!`);
  };

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const categories = [
    "All",
    ...new Set(products.map(p => p.category))
  ];

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" ||
      product.category === category;

    return matchesSearch && matchesCategory;
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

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

      {/* NAVIGATION BAR */}

      <header className="shop-navbar">

        <div className="shop-brand">
          <div className="brand-icon">S</div>
          <h2>ShopSphere</h2>
        </div>

        <nav className="shop-nav">

          <button
            className="shop-nav-button"
            onClick={() => navigate("/dashboard")}
          >
            Home
          </button>

          <button
            className="shop-nav-button"
            onClick={() => navigate("/profile")}
          >
            My Profile
          </button>

          <button
  className="gradient-button"
  onClick={() => navigate("/cart")}
>
  🛒 Cart ({cartCount})
</button>
          <button
            className="shop-nav-button"
            onClick={handleLogout}
          >
            <button
  className="shop-nav-button"
  onClick={() => navigate("/orders")}
>
  📦 My Orders
</button>
            Logout
          </button>

        </nav>

      </header>

      {/* HERO SECTION */}

      <section className="shop-hero">

        <div className="hero-label">
          WELCOME TO SHOPSPHERE
        </div>

        <h1>
          Find your next favourite.
        </h1>

        <p>
          Hello, {user.name || "Shopper"}!
          Discover amazing products at affordable prices.
        </p>

        <button
          className="gradient-button"
          onClick={() =>
            document.getElementById("product-section")
              .scrollIntoView({ behavior: "smooth" })
          }
        >
          Shop Now →
        </button>

      </section>

      {/* PRODUCT SECTION */}

      <section id="product-section">

        <h1>Explore Products</h1>

        <input
          className="glass-input shop-search"
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <div className="category-list">

          {categories.map(item => (
            <button
              key={item}
              className={
                category === item
                  ? "category-button selected"
                  : "category-button"
              }
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}

        </div>

        {message && (
          <div className="shop-message" role="status">
            {message}

            <button onClick={() => setMessage("")}>
              ×
            </button>
          </div>
        )}

        {loading && <p>Loading products...</p>}

        {error && <p className="edit-error">{error}</p>}

        {!loading && !error &&
          filteredProducts.length === 0 && (
            <p>No products found.</p>
          )
        }

        <div className="product-grid">

          {filteredProducts.map(product => (
            <article
              className="glass-card product-card"
              key={product._id}
            >

              <div className="product-image">

                {productIcons[product.name] || "📦"}

              </div>

              <span className="product-category">
                {product.category}
              </span>

              <h2>{product.name}</h2>

              <p className="product-description">
                {product.description}
              </p>

              <h2 className="product-price">
                ₹{product.price.toLocaleString("en-IN")}
              </h2>

              <p className="product-stock">
                {product.stock > 0
                  ? `${product.stock} in stock`
                  : "Out of stock"}
              </p>

              <button
                className="gradient-button"
                disabled={product.stock === 0}
                onClick={() => addToCart(product)}
              >
                🛒 Add to Cart
              </button>

            </article>
          ))}

        </div>

      </section>

      <footer className="dashboard-footer">
        ShopSphere © {new Date().getFullYear()}
      </footer>

    </div>
  );
}
