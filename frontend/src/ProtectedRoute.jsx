import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const [authorized, setAuthorized] = useState(null);

  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setAuthorized(false);
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5000/api/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          setAuthorized(true);
        } else {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setAuthorized(false);
        }
      } catch {
        setAuthorized(false);
      }
    };

    verifyUser();
  }, []);

  if (authorized === null) {
    return <p>Checking authentication...</p>;
  }

  if (!authorized) {
    return <Navigate to="/" replace />;
  }

  return children;
}