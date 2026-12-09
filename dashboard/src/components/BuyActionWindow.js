import React, { useContext, useState } from "react";

import axios from "axios";

import GeneralContext from "./GeneralContext";

import "./BuyActionWindow.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3002";
const LOGIN_URL =
  process.env.REACT_APP_LOGIN_URL || "http://localhost:3000/login";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// Handles both buy and sell. The execution price comes from the backend's
// simulated market feed, so the price shown here is informational only.
const BuyActionWindow = ({ mode = "BUY", uid, price = 0, maxQty = null }) => {
  const { closeTradeWindow, notifyPortfolioChange } = useContext(GeneralContext);
  const [stockQuantity, setStockQuantity] = useState(1);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isBuy = mode === "BUY";
  const marketPrice = Number(price) || 0;
  const orderValue = marketPrice * (Number(stockQuantity) || 0);

  const handleSubmit = async () => {
    if (submitting) return;

    setError("");
    setSuccess("");

    if (!uid) {
      setError("No instrument selected.");
      return;
    }

    const quantity = Number(stockQuantity);
    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError("Quantity must be a positive whole number.");
      return;
    }

    if (!isBuy && maxQty !== null && quantity > maxQty) {
      setError(`You can sell at most ${maxQty} share(s) of ${uid}.`);
      return;
    }

    setSubmitting(true);

    // Unique per submission: retries/duplicate clicks cannot book twice.
    const requestId =
      window.crypto && window.crypto.randomUUID
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    try {
      const response = await axios.post(
        `${API_URL}/trade/${isBuy ? "buy" : "sell"}`,
        { name: uid, qty: quantity, requestId },
        { withCredentials: true }
      );

      const data = response.data;
      setSuccess(
        `${data.message} Total ₹${formatMoney(
          data.order.total
        )}. Available balance ₹${formatMoney(data.balance)}.`
      );
      notifyPortfolioChange();
    } catch (err) {
      if (err.response?.status === 401) {
        window.location.replace(LOGIN_URL);
        return;
      }
      setError(
        err.response?.data?.error ||
          "Could not place the order. Make sure the backend is running on port 3002."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" id="buy-window" draggable="true">
      <div className="header">
        <h3>
          {uid} <span>NSE</span>
        </h3>
        <div className="market-options">
          <label>
            <input type="radio" name="market" defaultChecked /> {mode}
          </label>
          <label>
            <input type="radio" name="market" /> {mode === "BUY" ? "Limit" : "Market"}
          </label>
        </div>
      </div>

      <div className="regular-order">
        <div className="inputs">
          <fieldset>
            <legend>Qty.</legend>
            <input
              type="number"
              name="qty"
              id="qty"
              min="1"
              step="1"
              onChange={(e) => setStockQuantity(e.target.value)}
              value={stockQuantity}
              disabled={Boolean(success)}
            />
          </fieldset>
          <fieldset>
            <legend>Price (market)</legend>
            <input
              type="number"
              name="price"
              id="price"
              step="0.05"
              value={marketPrice.toFixed(2)}
              readOnly
              disabled
            />
          </fieldset>
        </div>

        {!isBuy && maxQty !== null && !success && (
          <p className="buy-hint">
            You currently own {maxQty} share(s) of {uid}.
          </p>
        )}

        {error && <p className="buy-error">{error}</p>}
        {success && <p className="buy-success">{success}</p>}
      </div>

      <div className="buttons">
        <span>
          {isBuy ? "Order value" : "Credit"} ₹{formatMoney(orderValue)}
        </span>
        <div>
          {success ? (
            <button
              type="button"
              className="btn btn-blue"
              onClick={closeTradeWindow}
            >
              Close
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-blue"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? "Placing..." : mode}
              </button>
              <button
                type="button"
                className="btn btn-grey"
                onClick={closeTradeWindow}
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default BuyActionWindow;
