import React, { useState } from "react";

const initialForm = {
  fullName: "",
  email: "",
  mobile: "",
  password: "",
};

function Signup() {
  const [form, setForm] = useState(initialForm);
  const [submittedName, setSubmittedName] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmittedName(form.fullName);
    setForm(initialForm);
  };

  return (
    <div className="container p-5 mb-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-7 col-lg-5">
          <h1 className="fs-2 mb-2">Sign up for a Zerodha account</h1>
          <p className="text-muted mb-4">
            A single account to invest in stocks, mutual funds and more.
          </p>

          {submittedName && (
            <div className="alert alert-success" role="alert">
              Thanks, {submittedName}! Your details look good. This
              demo stores them only in the browser — connect an auth API to
              complete the signup flow.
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

            <button type="submit" className="btn btn-primary w-100">
              Create account
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Signup;
