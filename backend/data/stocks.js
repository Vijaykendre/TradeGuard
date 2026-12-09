// Simulated market feed. Prices are intentionally static demo values that match
// the dashboard data; the server is the single source of truth for executions.
const stocks = [
  { symbol: "BHARTIARTL", companyName: "Bharti Airtel", price: 541.15, day: "+2.99%" },
  { symbol: "HDFCBANK", companyName: "HDFC Bank", price: 1522.35, day: "+0.11%" },
  { symbol: "HINDUNILVR", companyName: "Hindustan Unilever", price: 2417.4, day: "+0.21%" },
  { symbol: "INFY", companyName: "Infosys", price: 1555.45, day: "-1.60%" },
  { symbol: "ITC", companyName: "ITC", price: 207.9, day: "+0.80%" },
  { symbol: "KPITTECH", companyName: "KPIT Technologies", price: 266.45, day: "+3.54%" },
  { symbol: "M&M", companyName: "Mahindra & Mahindra", price: 779.8, day: "-0.01%" },
  { symbol: "RELIANCE", companyName: "Reliance Industries", price: 2112.4, day: "+1.44%" },
  { symbol: "SBIN", companyName: "State Bank of India", price: 430.2, day: "-0.34%" },
  { symbol: "SGBMAY29", companyName: "Sovereign Gold Bond 2029", price: 4719.0, day: "+0.15%" },
  { symbol: "TATAPOWER", companyName: "Tata Power", price: 124.15, day: "-0.24%" },
  { symbol: "TCS", companyName: "Tata Consultancy Services", price: 3194.8, day: "-0.25%" },
  { symbol: "WIPRO", companyName: "Wipro", price: 577.75, day: "+0.32%" },
  { symbol: "ONGC", companyName: "Oil & Natural Gas Corp", price: 116.8, day: "-0.09%" },
  { symbol: "QUICKHEAL", companyName: "Quick Heal Technologies", price: 308.55, day: "-0.15%" },
  { symbol: "HUL", companyName: "Hindustan Unilever (HUL)", price: 512.4, day: "+1.04%" },
  { symbol: "EVEREADY", companyName: "Eveready Industries", price: 312.35, day: "-1.24%" },
  { symbol: "JUBLFOOD", companyName: "Jubilant FoodWorks", price: 3082.65, day: "-1.35%" },
];

const bySymbol = new Map(stocks.map((stock) => [stock.symbol, stock]));

const getStock = (symbol) =>
  bySymbol.get(String(symbol || "").trim().toUpperCase()) || null;

module.exports = { stocks, getStock };
