import React, { useState } from "react";
import { Link } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3002";
const DASHBOARD_URL =
  process.env.REACT_APP_DASHBOARD_URL || "http://localhost:3001";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [user, setUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    // Open the tab during the submit gesture. A window.open() that runs after
    // `await` is usually blocked by popup blockers. The tab stays on
    // about:blank and only gets the dashboard URL once login succeeds.
    const dashboardTab = window.open("about:blank", "_blank");

    setSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Invalid email or password.");
      }

      setUser(data.user);
      setStatus({
        type: "success",
        message: `Welcome back, ${data.user.fullName}! Your dashboard opened in a new tab.`,
      });
      setForm({ email: "", password: "" });

      // The session cookie is already set by the API response, so the new tab
      // authenticates normally — no credentials are passed through the URL.
      if (dashboardTab) {
        dashboardTab.opener = null;
        dashboardTab.location.replace(DASHBOARD_URL);
      }
    } catch (error) {
      if (dashboardTab) {
        dashboardTab.close();
      }
      setStatus({
        type: "danger",
        message:
          error.message ||
          "Could not reach the server. Is the backend running on port 3002?",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container p-5 mb-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-7 col-lg-5">
          <h1 className="fs-2 mb-2">Log in to your account</h1>
          <p className="text-muted mb-4">
            Use the email and password you signed up with.
          </p>

          {status.message && (
            <div className={`alert alert-${status.type}`} role="alert">
              {status.message}
              {user && (
                <>
                  {" "}
                  <a href={DASHBOARD_URL} className="alert-link">
                    Open the dashboard
                  </a>
                  .
                </>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="border rounded p-4">
            <div className="mb-3">
              <label className="form-label" htmlFor="email">
                Email address
              </label>
              <input
                type="email"
                className="form-control"
                id="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <input
                type="password"
                className="form-control"
                id="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={submitting}
            >
              {submitting ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className="text-muted mt-3 mb-0">
            New to Zerodha? <Link to="/signup">Create an account</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
