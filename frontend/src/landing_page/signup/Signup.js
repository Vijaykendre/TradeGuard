import React, { useState } from "react";
import { Link } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3002";

const initialForm = {
  fullName: "",
  email: "",
  mobile: "",
  password: "",
};

function Signup() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setStatus({ type: "", message: "" });

    try {
      const response = await fetch(`${API_URL}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Could not create the account.");
      }

      setStatus({
        type: "success",
        message: `Welcome, ${data.user.fullName}! Your account is saved.`,
      });
      setForm(initialForm);
    } catch (error) {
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
          <h1 className="fs-2 mb-2">Sign up for a Zerodha account</h1>
          <p className="text-muted mb-4">
            A single account to invest in stocks, mutual funds and more.
          </p>

          {status.message && (
            <div className={`alert alert-${status.type}`} role="alert">
              {status.message}
              {status.type === "success" && (
                <>
                  {" "}
                  <Link to="/login" className="alert-link">
                    Log in now
                  </Link>
                  .
                </>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="border rounded p-4">
            <div className="mb-3">
              <label className="form-label" htmlFor="fullName">
                Full name
              </label>
              <input
                type="text"
                className="form-control"
                id="fullName"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                required
              />
            </div>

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

            <div className="mb-3">
              <label className="form-label" htmlFor="mobile">
                Mobile number
              </label>
              <input
                type="tel"
                className="form-control"
                id="mobile"
                name="mobile"
                value={form.mobile}
                onChange={handleChange}
                pattern="[0-9]{10}"
                title="Enter a 10 digit mobile number"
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
                minLength={8}
                required
              />
              <div className="form-text">
                Use at least 8 characters with a mix of letters and numbers.
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={submitting}
            >
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="text-muted mt-3 mb-0">
            Already have an account? <Link to="/login">Log in</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
