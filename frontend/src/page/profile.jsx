
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/profile",
          {
            headers: {
              Authorization:
                `Bearer ${localStorage.getItem("token")}`
            }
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
          setError(data.error || "Unable to load profile");
          return;
        }

        setUser(data);
      } catch {
        setError("Cannot connect to backend.");
      }
    };

    fetchProfile();
  }, [navigate]);

  if (error) {
    return <p style={{ padding: 30 }}>{error}</p>;
  }

  if (!user) {
    return <p style={{ padding: 30 }}>Loading profile...</p>;
  }

  const initials = (user.name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word[0])
    .join("")
    .toUpperCase();

  return (
    <div className="profile-page">

      <div className="glass-card profile-card">

        <button
          className="back-button"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to Dashboard
        </button>

        <div className="profile-cover"></div>

        <div className="large-avatar profile-avatar">
          {initials}
        </div>

        <div className="profile-heading">
          <h1>{user.name}</h1>
          <p>{user.email}</p>

          <span className="active-status">
            ● Account active
          </span>
        </div>

        <h2>Personal Information</h2>

        <div className="profile-info">
          <label>Full Name</label>
          <p>{user.name}</p>
        </div>

        <div className="profile-info">
          <label>Email Address</label>
          <p>{user.email}</p>
        </div>

        <div className="profile-info">
          <label>Member Since</label>
          <p>
            {user.createdAt
              ? new Date(user.createdAt).toLocaleDateString("en-IN")
              : "Not available"}
          </p>
        </div>

        <button
          className="gradient-button"
          style={{ width: "100%", marginTop: "24px" }}
          onClick={() => navigate("/edit-profile")}
        >
          ✎ Edit Profile
        </button>

      </div>
    </div>
  );
}
