import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { VerticalGraph } from "./VerticalGraph";
import GeneralContext from "./GeneralContext";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3002";
const LOGIN_URL =
  process.env.REACT_APP_LOGIN_URL || "http://localhost:3000/login";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const Holdings = () => {
  const [allHoldings, setAllHoldings] = useState([]);
  const [error, setError] = useState("");
  const { openSellWindow, refreshKey } = useContext(GeneralContext);

  useEffect(() => {
    axios
      .get(`${API_URL}/allHoldings`, { withCredentials: true })
      .then((res) => {
        setAllHoldings(res.data);
      })
      .catch((err) => {
        if (err.response?.status === 401) {
          window.location.replace(LOGIN_URL);
          return;
        }
        setError(
          "Could not load your holdings. Make sure the backend is running on port 3002."
        );
      });
  }, [refreshKey]);

  const labels = allHoldings.map((subArray) => subArray["name"]);

  const data = {
    labels,
    datasets: [
      {
        label: "Stock Price",
        data: allHoldings.map((stock) => stock.price),
        backgroundColor: "rgba(255, 99, 132, 0.5)",
      },
    ],
  };

  const totalInvestment = allHoldings.reduce(
    (total, stock) => total + stock.avg * stock.qty,
    0
  );
  const currentValue = allHoldings.reduce(
    (total, stock) => total + stock.price * stock.qty,
    0
  );
  const profitLoss = currentValue - totalInvestment;
  const profitLossPercent = totalInvestment
    ? (profitLoss / totalInvestment) * 100
    : 0;

  return (
    <>
      <h3 className="title">Holdings ({allHoldings.length})</h3>

      {error && <p className="holdings-error">{error}</p>}

      {!error && allHoldings.length === 0 && (
        <div className="holdings-empty">
          <p>You do not own any stocks yet.</p>
          <p className="text-muted">
            Use the Buy button in the watchlist to make your first purchase.
          </p>
        </div>
      )}

      <div className="order-table">
        <table>
          <thead>
            <tr>
              <th>Instrument</th>
              <th>Qty.</th>
              <th>Avg. cost</th>
              <th>LTP</th>
              <th>Cur. val</th>
              <th>P&L</th>
              <th>Net chg.</th>
              <th>Day chg.</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {allHoldings.map((stock, index) => {
              const curValue = stock.price * stock.qty;
              const isProfit = curValue - stock.avg * stock.qty >= 0.0;
              const profClass = isProfit ? "profit" : "loss";
              const dayClass = stock.isLoss ? "loss" : "profit";

              return (
                <tr key={index}>
                  <td>{stock.name}</td>
                  <td>{stock.qty}</td>
                  <td>{formatMoney(stock.avg)}</td>
                  <td>{formatMoney(stock.price)}</td>
                  <td>{formatMoney(curValue)}</td>
                  <td className={profClass}>
                    {formatMoney(curValue - stock.avg * stock.qty)}
                  </td>
                  <td className={profClass}>{stock.net}</td>
                  <td className={dayClass}>{stock.day}</td>
                  <td>
                    <button
                      type="button"
                      className="sell-btn"
                      onClick={() =>
                        openSellWindow(stock.name, stock.price, stock.qty)
                      }
                    >
                      Sell
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {allHoldings.length > 0 && (
        <>
          <div className="row">
            <div className="col">
              <h5>{formatMoney(totalInvestment)}</h5>
              <p>Total investment</p>
            </div>
            <div className="col">
              <h5>{formatMoney(currentValue)}</h5>
              <p>Current value</p>
            </div>
            <div className="col">
              <h5>
                {formatMoney(profitLoss)} ({profitLossPercent >= 0 ? "+" : ""}
                {profitLossPercent.toFixed(2)}%)
              </h5>
              <p>P&L</p>
            </div>
          </div>
          <VerticalGraph data={data} />
        </>
      )}
    </>
  );
};

export default Holdings;
