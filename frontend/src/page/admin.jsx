
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Admin() {
  const navigate = useNavigate();

  const [active, setActive] = useState("overview");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR"
    });

  useEffect(() => {
    const loadData = async () => {
      try {
        const token = localStorage.getItem("token");

        const fetchData = async (endpoint) => {
          const response = await fetch(
            `http://localhost:5000/api/admin/${endpoint}`,
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          if (response.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/", { replace: true });
            throw new Error("Please login again");
          }

          if (response.status === 403) {
            throw new Error("Admin access required");
          }

          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              data.error || "Unable to load data"
            );
          }

          return data;
        };

        const statsData = await fetchData("stats");

        const [productData, orderData, customerData] =
          await Promise.all([
            fetchData("products"),
            fetchData("orders"),
            fetchData("customers")
          ]);

        setStats(statsData);
        setProducts(productData);
        setOrders(orderData);
        setCustomers(customerData);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  if (loading) {
    return (
      <div className="shop-page">
        <h2>Loading Admin Dashboard...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="shop-page">
        <div className="glass-card empty-cart">
          <h2>Unable to open Admin Dashboard</h2>
          <p>{error}</p>

          <button
            className="gradient-button"
            onClick={() => navigate("/dashboard")}
          >
            Return to Store
          </button>
        </div>
      </div>
    );
  }

  const cards = [
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: "👥"
    },
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: "📦"
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: "🛒"
    },
    {
      title: "Demo Order Value",
      value: formatPrice(stats.totalRevenue),
      icon: "💰"
    },
    {
      title: "New Orders",
      value: stats.pendingOrders,
      icon: "⏳"
    },
    {
      title: "Delivered Orders",
      value: stats.deliveredOrders,
      icon: "🚚"
    }
  ];

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}

      <aside className="admin-sidebar">

        <div className="admin-brand">
          <h2>🛡️ ShopSphere</h2>
          <p>Admin Panel</p>
        </div>

        {[
          ["overview", "📊 Overview"],
          ["products", "📦 Products"],
          ["orders", "🛒 Orders"],
          ["customers", "👥 Customers"]
        ].map(([key, label]) => (
          <button
            key={key}
            className={
              active === key
                ? "admin-nav active-admin"
                : "admin-nav"
            }
            onClick={() => setActive(key)}
          >
            {label}
          </button>
        ))}

        <button
          className="admin-nav"
          onClick={() => navigate("/dashboard")}
        >
          🏪 Visit Store
        </button>

        <button
          className="admin-nav admin-logout"
          onClick={logout}
        >
          🚪 Logout
        </button>

      </aside>

      {/* MAIN CONTENT */}

      <main className="admin-main">

        <header className="admin-header">
          <div>
            <h1>
              {active.charAt(0).toUpperCase() +
                active.slice(1)}
            </h1>

            <p>ShopSphere Management System</p>
          </div>

          <span className="admin-badge">
            Administrator
          </span>
        </header>

        {/* OVERVIEW */}

        {active === "overview" && (
          <>
            <div className="admin-stats-grid">

              {cards.map(card => (
                <div
                  className="glass-card admin-stat"
                  key={card.title}
                >
                  <span>{card.icon}</span>
                  <p>{card.title}</p>
                  <h2>{card.value}</h2>
                </div>
              ))}

            </div>

            <section className="glass-card admin-section">

              <h2>Recent Orders</h2>

              {orders.length === 0 && (
                <p>No orders available.</p>
              )}

              {orders.slice(0, 5).map(order => (
                <div
                  className="admin-recent-order"
                  key={order._id}
                >
                  <div>
                    <strong>
                      #{order._id.slice(-8).toUpperCase()}
                    </strong>
                    <p>
                      {order.user?.name || "Unknown customer"}
                    </p>
                  </div>

                  <strong>
                    {formatPrice(order.totalAmount)}
                  </strong>

                  <span className="order-status">
                    {order.orderStatus}
                  </span>
                </div>
              ))}

            </section>
          </>
        )}

        {/* PRODUCTS */}

        {active === "products" && (
          <section className="glass-card admin-section">

            <h2>All Products ({products.length})</h2>

            <div className="admin-table-wrapper">
              <table className="admin-table">

                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Rating</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map(product => (
                    <tr key={product._id}>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>{formatPrice(product.price)}</td>
                      <td>{product.stock}</td>
                      <td>⭐ {product.rating}</td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          </section>
        )}

        {/* ORDERS */}

        {active === "orders" && (
          <section className="glass-card admin-section">

            <h2>All Orders ({orders.length})</h2>

            <div className="admin-table-wrapper">
              <table className="admin-table">

                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map(order => (
                    <tr key={order._id}>
                      <td>
                        #{order._id.slice(-8).toUpperCase()}
                      </td>
                      <td>
                        {order.user?.name || "Unknown"}
                      </td>
                      <td>
                        {formatPrice(order.totalAmount)}
                      </td>
                      <td>{order.paymentStatus}</td>
                      <td>
                        <span className="order-status">
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          </section>
        )}

        {/* CUSTOMERS */}

        {active === "customers" && (
          <section className="glass-card admin-section">

            <h2>
              Registered Customers ({customers.length})
            </h2>

            <div className="admin-table-wrapper">
              <table className="admin-table">

                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map(customer => (
                    <tr key={customer._id}>
                      <td>{customer.name}</td>
                      <td>{customer.email}</td>
                      <td>{customer.role || "customer"}</td>
                      <td>
                        {new Date(customer.createdAt)
                          .toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          </section>
        )}

      </main>

    </div>
  );
}
