import React, { useEffect, useState } from "react";

import Dashboard from "./Dashboard";
import TopBar from "./TopBar";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3002";
const LOGIN_URL =
  process.env.REACT_APP_LOGIN_URL || "http://localhost:3000/login";

// The dashboard lives on a different port from the landing page, but the
// session cookie is scoped to `localhost`, so it is sent automatically as long
// as every request asks for credentials.
const Home = () => {
  const [sessionStatus, setSessionStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    fetch(`${API_URL}/me`, { credentials: "include" })
      .then((response) => {
        if (!active) return;
        if (response.ok) {
          setSessionStatus("authenticated");
          return;
        }
        setSessionStatus("unauthenticated");
        window.location.replace(LOGIN_URL);
      })
      .catch(() => {
        if (!active) return;
        setSessionStatus("unauthenticated");
        window.location.replace(LOGIN_URL);
      });

    return () => {
      active = false;
    };
  }, []);

  if (sessionStatus !== "authenticated") {
    return (
      <div className="container p-5 text-center">
        <p className="text-muted mb-0">
          {sessionStatus === "checking"
            ? "Checking your session..."
            : "Redirecting to login..."}
        </p>
      </div>
    );
  }

  return (
    <>
      <TopBar />
      <Dashboard />
    </>
  );
};

export default Home;
