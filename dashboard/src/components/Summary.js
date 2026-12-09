import React, { useContext, useEffect, useState } from "react";
import axios from "axios";

import GeneralContext from "./GeneralContext";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3002";
const LOGIN_URL =
  process.env.REACT_APP_LOGIN_URL || "http://localhost:3000/login";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const Summary = () => {
  const { refreshKey } = useContext(GeneralContext);
  const [user, setUser] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      axios.get(`${API_URL}/me`, { withCredentials: true }),
      axios.get(`${API_URL}/allHoldings`, { withCredentials: true }),
    ])
      .then(([meResponse, holdingsResponse]) => {
        setUser(meResponse.data.user);
        setHoldings(holdingsResponse.data);
      })
      .catch((err) => {
        if (err.response?.status === 401) {
          window.location.replace(LOGIN_URL);
          return;
        }
        setError("Could not load your account summary.");
      });
  }, [refreshKey]);

  const investment = holdings.reduce(
    (total, stock) => total + stock.avg * stock.qty,
    0
  );
  const currentValue = holdings.reduce(
    (total, stock) => total + stock.price * stock.qty,
    0
  );
  const profitLoss = currentValue - investment;
  const profitLossPercent = investment ? (profitLoss / investment) * 100 : 0;

  return (
    <>
      <div className="username">
        <h6>Hi, {user ? user.fullName.split(" ")[0] : "there"}!</h6>
        <hr className="divider" />
      </div>

      {error && <p className="holdings-error">{error}</p>}

      <div className="section">
        <span>
          <p>Equity</p>
        </span>

        <div className="data">
          <div className="first">
            <h3>{formatMoney(user ? user.balance : 0)}</h3>
            <p>Margin available</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Margins used <span>0.00</span>{" "}
            </p>
            <p>
              Opening balance{" "}
              <span>{formatMoney(user ? user.balance : 0)}</span>{" "}
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>Holdings ({holdings.length})</p>
        </span>

        <div className="data">
          <div className="first">
            <h3 className={profitLoss >= 0 ? "profit" : "loss"}>
              {formatMoney(profitLoss)}{" "}
              <small>
                {profitLossPercent >= 0 ? "+" : ""}
                {profitLossPercent.toFixed(2)}%
              </small>{" "}
            </h3>
            <p>P&L</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Current Value <span>{formatMoney(currentValue)}</span>{" "}
            </p>
            <p>
              Investment <span>{formatMoney(investment)}</span>{" "}
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>
    </>
  );
};

export default Summary;
