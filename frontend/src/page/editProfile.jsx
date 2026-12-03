
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function EditProfile() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleUnauthorized = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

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

        if (response.status === 401) {
          handleUnauthorized();
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Unable to load profile"
          );
        }

        setName(data.name);
        setEmail(data.email);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization:
              `Bearer ${localStorage.getItem("token")}`
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim()
          })
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Profile update failed"
        );
      }

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      alert("Profile updated successfully!");

      navigate("/profile");

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p style={{ padding: 30 }}>Loading...</p>;
  }

  const initials = (name.trim() || "User")
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word[0])
    .join("")
    .toUpperCase();

  return (
    <div className="profile-page">

      <div className="glass-card edit-profile-card">

        <button
          className="back-button"
          onClick={() => navigate("/profile")}
        >
          ← Back to Profile
        </button>

        <div className="large-avatar edit-avatar">
          {initials}
        </div>

        <div className="edit-heading">
          <h1>Edit Profile</h1>

          <p>
            Update your personal information
            and account details.
          </p>
        </div>

        <form
          className="edit-form"
          onSubmit={handleSubmit}
        >

          <div>
            <label htmlFor="edit-name">
              Full Name
            </label>

            <input
              id="edit-name"
              className="glass-input"
              type="text"
              value={name}
              placeholder="Enter your full name"
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="edit-email">
              Email Address
            </label>

            <input
              id="edit-email"
              className="glass-input"
              type="email"
              value={email}
              placeholder="Enter your email"
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="edit-error" role="alert">
              {error}
            </div>
          )}

          <div className="edit-note">
            🔒 Your changes will be saved to your
            account database.
          </div>

          <div className="edit-actions">

            <button
              type="button"
              className="cancel-button"
              disabled={saving}
              onClick={() => navigate("/profile")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="gradient-button"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : "Save Changes"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}
