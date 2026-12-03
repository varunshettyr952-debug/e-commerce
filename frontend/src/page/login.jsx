import React, { useState } from "react";

function Login({ goToSignup, onLoginSuccess }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");

    if (!email || !password) {
      setMessage("Please enter email and password");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        if (response.ok) {

  if (isLogin) {

    // Login successful
    navigate("/dashboard");

  } else {

    // Signup successful
    setIsLogin(true);
    setPassword("");
    setStatusMessage(
      "✅ Account created successfully! Please login."
    );

  }

}
        // Save login token
        localStorage.setItem("token", data.token);

        // Save user information
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        setMessage("Login successful!");

        console.log("Logged in user:", data.user);

        // Go to home page after successful login
        if (onLoginSuccess) {
          onLoginSuccess();
        }
      } else {
        setMessage(data.message || "Login failed");
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">

        <h2>Welcome Back</h2>
        <p>Login to your account</p>

        <form onSubmit={handleLogin}>
          {!isLogin && (
  <input
    type="text"
    placeholder="Enter your name"
    value={name}
    onChange={(e) => setName(e.target.value)}
    required
    style={styles.input}
  />
)}

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit">
            Login
          </button>

        </form>

        {message && (
          <p className="message">
            {message}
          </p>
        )}

        <p className="switch-text">
          Don't have an account?{" "}

          <button
            type="button"
            className="link-button"
            onClick={goToSignup}
          >
            Sign Up
          </button>

        </p>

      </div>
    </div>
  );
}

export default Login;
