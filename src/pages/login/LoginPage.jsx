import { useState } from "react";
import { Link } from "react-router-dom";
import { startApsLogin } from "../../lib/apsAuth";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
  event.preventDefault();

  const storedUsers = JSON.parse(localStorage.getItem("users")) || [];

  const approvedUser = storedUsers.find(
    (user) => user.email?.toLowerCase().trim() === email.toLowerCase().trim()
  );

  if (!approvedUser) {
    setMessage("No approved account found for that email.");
    return;
  }

  localStorage.removeItem("currentUser");
sessionStorage.removeItem("pendingLoginEmail");
sessionStorage.removeItem("apsCallbackProcessed");

  sessionStorage.setItem(
    "pendingLoginEmail",
    approvedUser.email.toLowerCase().trim()
  );

  try {
    await startApsLogin();
  } catch (error) {
    console.error(error);
    setMessage("Could not start Autodesk login.");
  }
};

  return (
    <div style={{ padding: "40px" }}>
      <h1>Login</h1>
      <p>Enter your approved email to continue to Autodesk sign in.</p>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "12px" }}>
          <label>Email</label>
          <br />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <button type="submit">Continue to Autodesk</button>
      </form>

      {message && <p style={{ color: "red", marginTop: "12px" }}>{message}</p>}

      <div style={{ marginTop: "20px" }}>
        <Link to="/">Go back</Link>
      </div>
    </div>
  );
}