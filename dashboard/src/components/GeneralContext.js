import React, { useState } from "react";

import BuyActionWindow from "./BuyActionWindow";

const GeneralContext = React.createContext({
  openBuyWindow: (uid) => {},
  openSellWindow: (uid) => {},
  closeTradeWindow: () => {},
  notifyPortfolioChange: () => {},
  refreshKey: 0,
});

export const GeneralContextProvider = ({ children }) => {
  const [tradeWindow, setTradeWindow] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleOpenBuyWindow = (uid, price) => {
    setTradeWindow({ mode: "BUY", uid, price, maxQty: null });
  };

  const handleOpenSellWindow = (uid, price, maxQty = null) => {
    setTradeWindow({ mode: "SELL", uid, price, maxQty });
  };

  const handleCloseTradeWindow = () => {
    setTradeWindow(null);
  };

  const notifyPortfolioChange = () => {
    setRefreshKey((key) => key + 1);
  };

  return (
    <GeneralContext.Provider
      value={{
        openBuyWindow: handleOpenBuyWindow,
        openSellWindow: handleOpenSellWindow,
        closeTradeWindow: handleCloseTradeWindow,
        notifyPortfolioChange,
        refreshKey,
      }}
    >
      {children}
      {tradeWindow && (
        <BuyActionWindow
          mode={tradeWindow.mode}
          uid={tradeWindow.uid}
          price={tradeWindow.price}
          maxQty={tradeWindow.maxQty}
        />
      )}
    </GeneralContext.Provider>
  );
};

export default GeneralContext;
