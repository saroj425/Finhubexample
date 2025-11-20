// server.js
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors({ origin: "*" }));

const PORT = 5000;
const API_KEY = prcocess.env.APP_API_KEY;

// Fetch symbols
async function fetchSymbols(market) {
  try {
    const url = `https://api.polygon.io/v3/reference/tickers?market=${market}&active=true&limit=20&apiKey=${API_KEY}`;
    const res = await axios.get(url);
    return res.data.results.map((t) => ({
      symbol: t.ticker,
      name: t.name,
    }));
  } catch {
    return [];
  }
}

// Fetch previous close price (today close is simulated by previous for free plan)
async function fetchPrice(symbol) {
  try {
    const url = `https://api.polygon.io/v2/aggs/ticker/${symbol}/prev?adjusted=true&apiKey=${API_KEY}`;
    const res = await axios.get(url);
    const result = res.data.results[0];
    return {
      price: result?.c || 0,
      prevClose: result?.o || 0,
    };
  } catch {
    return { price: 0, prevClose: 0 };
  }
}

// Calculate % change
function calcChange(price, prevClose) {
  if (!prevClose || prevClose === 0) return 0;
  return (((price - prevClose) / prevClose) * 100).toFixed(2);
}

app.get("/all-markets", async (req, res) => {
  try {
    const [stocks, crypto, forex] = await Promise.all([
      fetchSymbols("stocks"),
      fetchSymbols("crypto"),
      fetchSymbols("fx"),
    ]);

    const attachPrices = async (items) =>
      Promise.all(
        items.map(async (item) => {
          const { price, prevClose } = await fetchPrice(item.symbol);
          return { ...item, price, change: calcChange(price, prevClose) };
        })
      );

    const stocksWithPrice = await attachPrices(stocks);
    const cryptoWithPrice = await attachPrices(crypto);
    const forexWithPrice = await attachPrices(forex);

    res.json({
      stocks: stocksWithPrice,
      crypto: cryptoWithPrice,
      forex: forexWithPrice,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
