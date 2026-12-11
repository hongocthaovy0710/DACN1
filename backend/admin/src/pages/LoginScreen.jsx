import { useState } from "react";
import { Shield } from "lucide-react";
import { adminApi, ADMIN_SESSION_KEY } from "@/services/adminApi";

function LoginScreen({ onLogin }) {
  const [form, setForm] = useState({ username: "admin", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const res = await adminApi.login(form.username, form.password);
      localStorage.setItem(
        ADMIN_SESSION_KEY,
        JSON.stringify({
          username: form.username,
          token: res.token,
          expiresAt: res.expiresAt,
        }),
      );
      onLogin();
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          "The admin username or password is incorrect.",
      );
    }
  };

  return (
    <main className="login-shell">
      <section className="login-visual">
        <div className="visual-topline">
          <span>TripBuddy</span>
          <strong>Operations Portal</strong>
        </div>

        <div className="visual-copy">
          <p>Admin access</p>
          <h1>Review every trip service from one calm workspace.</h1>
        </div>

        <div className="visual-metrics">
          <div>
            <strong>24/7</strong>
            <span>Booking desk</span>
          </div>
          <div>
            <strong>Live</strong>
            <span>Firestore data</span>
          </div>
        </div>
      </section>

      <section className="login-card" aria-label="Admin login">
        <div className="brand-lockup">
          <div className="brand-mark">
            <Shield size={26} />
          </div>
          <div>
            <span>TripBuddy Admin</span>
            <strong>Sign in</strong>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <label>
            Username
            <input
              value={form.username}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  username: event.target.value,
                }))
              }
              autoComplete="username"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
              autoComplete="current-password"
            />
          </label>

          {error && <div className="error-box">{error}</div>}

          <button className="primary-button" type="submit">
            <Shield size={18} />
            Enter dashboard
          </button>
        </form>
      </section>
    </main>
  );
}

export default LoginScreen;
