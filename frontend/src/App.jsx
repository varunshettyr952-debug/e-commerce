
import { useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate
} from "react-router-dom";

import Dashboard from "./page/dashboard.jsx";
import Profile from "./page/profile.jsx";
import EditProfile from "./page/editProfile.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import Cart from "./page/cart.jsx";
import Checkout from "./page/checkout.jsx";
import Payment from "./page/payment.jsx";
import Orders from "./page/orders.jsx";
import Admin from "./page/admin.jsx";

function LoginPage() {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage("");
    setSuccess(false);
    setLoading(true);

    const endpoint = isLogin
      ? "/api/login"
      : "/api/signup";

    try {
      const response = await fetch(
        `http://localhost:5000${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name,
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (response.ok) {
        if (isLogin) {
          localStorage.setItem("token", data.token);

          localStorage.setItem(
            "user",
            JSON.stringify(data.user)
          );

          if (data.user.role === "admin") {
  navigate("/admin", { replace: true });
} else {
  navigate("/dashboard", { replace: true });
}
        } else {
          setSuccess(true);
          setStatusMessage(
            "Account created successfully! Please sign in."
          );

          setIsLogin(true);
          setName("");
          setPassword("");
        }
      } else {
        setStatusMessage(
          data.error || data.message || "Something went wrong"
        );
      }
    } catch {
      setStatusMessage("Cannot connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>

      <div style={styles.orbOne}></div>
      <div style={styles.orbTwo}></div>

      <div className="glass-card" style={styles.card}>

        <div style={styles.logoIcon}>M</div>

        <h1 style={styles.logo}>MyPortal</h1>

        <p style={styles.subtitle}>
          Your personal digital workspace
        </p>

        <h2 style={styles.heading}>
          {isLogin ? "Welcome Back!" : "Create Account"}
        </h2>

        <p style={styles.description}>
          {isLogin
            ? "Sign in to access your account"
            : "Start your journey with MyPortal"}
        </p>

        <form onSubmit={handleSubmit} style={styles.form}>

          {!isLogin && (
            <div>
              <label style={styles.label} htmlFor="name">
                Full Name
              </label>

              <input
                id="name"
                className="glass-input"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div>
            <label style={styles.label} htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              className="glass-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={styles.label} htmlFor="password">
              Password
            </label>

            <div style={styles.passwordContainer}>

              <input
                id="password"
                className="glass-input"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={isLogin ? undefined : 6}
                style={{ paddingRight: "75px" }}
                required
              />

              <button
                type="button"
                style={styles.showButton}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>

            </div>
          </div>

          <button
            type="submit"
            className="gradient-button"
            disabled={loading}
            style={{ marginTop: "8px" }}
          >
            {loading
              ? "Please wait..."
              : isLogin
              ? "Sign In →"
              : "Create Account →"}
          </button>

        </form>

        {statusMessage && (
          <p
            role="status"
            style={{
              ...styles.message,
              color: success ? "#86efac" : "#fca5a5",
              background: success
                ? "rgba(34,197,94,0.1)"
                : "rgba(239,68,68,0.1)"
            }}
          >
            {statusMessage}
          </p>
        )}

        <div style={styles.divider}></div>

        <p style={styles.toggleText}>
          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}

          {" "}

          <button
            type="button"
            style={styles.link}
            disabled={loading}
            onClick={() => {
              setIsLogin(!isLogin);
              setStatusMessage("");
              setPassword("");
              setShowPassword(false);
            }}
          >
            {isLogin ? "Sign Up" : "Sign In"}
          </button>
        </p>

        <p style={styles.footer}>
          MyPortal © {new Date().getFullYear()}
        </p>

      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<LoginPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit-profile"
          element={
            <ProtectedRoute>
              <EditProfile />
            </ProtectedRoute>
          }
        />
        <Route
  path="/cart"
  element={
    <ProtectedRoute>
      <Cart />
    </ProtectedRoute>
  }
/>
<Route
  path="/checkout"
  element={
    <ProtectedRoute>
      <Checkout />
    </ProtectedRoute>
  }
/>

<Route
  path="/payment"
  element={
    <ProtectedRoute>
      <Payment />
    </ProtectedRoute>
  }
/>
<Route
  path="/orders"
  element={
    <ProtectedRoute>
      <Orders />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin"
  element={
    <ProtectedRoute>
      <Admin />
    </ProtectedRoute>
  }
/>

      </Routes>
    </BrowserRouter>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "25px",
    position: "relative",
    overflow: "hidden"
  },

  orbOne: {
    position: "absolute",
    width: "350px",
    height: "350px",
    borderRadius: "50%",
    background: "#7c3aed",
    filter: "blur(120px)",
    opacity: 0.3,
    top: "-100px",
    left: "-100px",
    pointerEvents: "none"
  },

  orbTwo: {
    position: "absolute",
    width: "350px",
    height: "350px",
    borderRadius: "50%",
    background: "#2563eb",
    filter: "blur(120px)",
    opacity: 0.3,
    bottom: "-100px",
    right: "-100px",
    pointerEvents: "none"
  },

  card: {
    width: "100%",
    maxWidth: "430px",
    position: "relative",
    zIndex: 1,
    textAlign: "center"
  },

  logoIcon: {
    width: "65px",
    height: "65px",
    margin: "0 auto 15px",
    borderRadius: "20px",
    background: "linear-gradient(135deg,#8b5cf6,#3b82f6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "32px",
    fontWeight: "bold",
    color: "white",
    boxShadow: "0 0 30px rgba(124,58,237,0.5)"
  },

  logo: {
    fontSize: "32px",
    color: "#f8fafc",
    marginBottom: "5px"
  },

  subtitle: {
    fontSize: "14px",
    color: "#94a3b8",
    marginBottom: "30px"
  },

  heading: {
    fontSize: "25px",
    marginBottom: "8px"
  },

  description: {
    color: "#94a3b8",
    fontSize: "14px",
    marginBottom: "25px"
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    textAlign: "left"
  },

  label: {
    display: "block",
    fontSize: "14px",
    marginBottom: "8px",
    color: "#e2e8f0"
  },

  passwordContainer: {
    position: "relative"
  },

  showButton: {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "transparent",
    border: "none",
    color: "#c4b5fd",
    fontSize: "13px"
  },

  message: {
    fontSize: "14px",
    padding: "12px",
    borderRadius: "10px",
    marginTop: "15px"
  },

  divider: {
    height: "1px",
    background: "rgba(255,255,255,0.12)",
    margin: "25px 0"
  },

  toggleText: {
    color: "#94a3b8",
    fontSize: "14px"
  },

  link: {
    color: "#c4b5fd",
    fontWeight: "bold",
    background: "transparent",
    border: "none",
    padding: "4px"
  },

  footer: {
    color: "#94a3b8",
    fontSize: "12px",
    marginTop: "25px"
  }
};
