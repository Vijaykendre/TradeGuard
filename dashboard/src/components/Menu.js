import React, { useEffect, useState } from "react";

import { Link } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3002";
const LOGIN_URL =
  process.env.REACT_APP_LOGIN_URL || "http://localhost:3000/login";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "ZU";

const Menu = () => {
  const [selectedMenu, setSelectedMenu] = useState(0);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    let active = true;

    fetch(`${API_URL}/me`, { credentials: "include" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (active) setUser(data ? data.user : null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoadingUser(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleMenuClick = (index) => {
    setSelectedMenu(index);
  };

  const handleProfileClick = () => {
    if (!user) {
      window.location.href = LOGIN_URL;
      return;
    }
    setIsProfileDropdownOpen((open) => !open);
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      window.location.href = LOGIN_URL;
    }
  };

  const menuClass = "menu";
  const activeMenuClass = "menu selected";
  const displayName = user ? user.fullName.split(" ")[0] : "Login";

  return (
    <div className="menu-container">
      <img src="/logo.png" alt="Zerodha logo" style={{ width: "50px" }} />
      <div className="menus">
        <ul>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/"
              onClick={() => handleMenuClick(0)}
            >
              <p className={selectedMenu === 0 ? activeMenuClass : menuClass}>
                Dashboard
              </p>
            </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/orders"
              onClick={() => handleMenuClick(1)}
            >
              <p className={selectedMenu === 1 ? activeMenuClass : menuClass}>
                Orders
              </p>
            </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/holdings"
              onClick={() => handleMenuClick(2)}
            >
              <p className={selectedMenu === 2 ? activeMenuClass : menuClass}>
                Holdings
              </p>
            </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/positions"
              onClick={() => handleMenuClick(3)}
            >
              <p className={selectedMenu === 3 ? activeMenuClass : menuClass}>
                Positions
              </p>
            </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/funds"
              onClick={() => handleMenuClick(4)}
            >
              <p className={selectedMenu === 4 ? activeMenuClass : menuClass}>
                Funds
              </p>
            </Link>
          </li>
          <li>
            <Link
              style={{ textDecoration: "none" }}
              to="/apps"
              onClick={() => handleMenuClick(6)}
            >
              <p className={selectedMenu === 6 ? activeMenuClass : menuClass}>
                Apps
              </p>
            </Link>
          </li>
        </ul>
        <hr />
        <div
          className="profile"
          style={{ position: "relative" }}
          onClick={handleProfileClick}
          title={user ? user.email : "Log in"}
        >
          <div className="avatar">
            {loadingUser ? "..." : getInitials(user ? user.fullName : "")}
          </div>
          <p className="username">{loadingUser ? "Loading" : displayName}</p>

          {isProfileDropdownOpen && user && (
            <div
              style={{
                position: "absolute",
                right: 0,
                top: "100%",
                zIndex: 10,
                minWidth: "220px",
                background: "#fff",
                border: "1px solid #eee",
                borderRadius: "4px",
                padding: "12px",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
                cursor: "default",
              }}
            >
              <p style={{ margin: 0, fontWeight: 500 }}>{user.fullName}</p>
              <p style={{ margin: 0, fontSize: "0.8rem", color: "#777" }}>
                {user.email}
              </p>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger mt-3 w-100"
                onClick={handleLogout}
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Menu;
