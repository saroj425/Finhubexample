import { useEffect, useState } from "react";
import axios from "axios";

export default function LiveMarkets() {
  const [data, setData] = useState({ stocks: [], crypto: [], forex: [] });

  useEffect(() => {
    async function load() {
      try {
        const res = await axios.get("http://localhost:5000/all-markets");
        const newData = res.data;

        setData((prevData) => {
          const merged = { ...prevData };

          ["stocks", "crypto", "forex"].forEach((market) => {
            merged[market] = (newData[market] || []).map((item) => {
              const oldItem = prevData[market].find((p) => p.symbol === item.symbol);

              return {
                ...item,
                oldPrice: oldItem ? oldItem.price : item.price, // retain old for comparison
                price: item.price || (oldItem ? oldItem.price : 0),
                change: item.change || (oldItem ? oldItem.change : 0),
              };
            });

            // Keep previous symbols that are missing in new fetch
            prevData[market].forEach((oldItem) => {
              if (!merged[market].some((i) => i.symbol === oldItem.symbol)) {
                merged[market].push(oldItem);
              }
            });
          });

          return merged;
        });
      } catch (err) {
        console.error("API fetch error:", err);
      }
    }

    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  const renderMarketTable = (market) => (
    <table border="1" cellPadding="5" style={{ marginBottom: "20px" }}>
      <thead>
        <tr>
          <th>Symbol</th>
          <th>Price</th>
          <th>% Change</th>
        </tr>
      </thead>
      <tbody>
        {data[market].map((item) => {
          const isUp = item.price > item.oldPrice;
          const isDown = item.price < item.oldPrice;
          return (
            <tr key={item.symbol}>
              <td>{item.symbol}</td>
              <td style={{ color: isUp ? "green" : isDown ? "red" : "black" }}>
                {item.price}
              </td>
              <td style={{ color: item.change >= 0 ? "green" : "red" }}>
                {item.change}%
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );

  return (
    <div style={{ padding: "20px" }}>
      <h1>Live Markets Dashboard</h1>
      <h2>Stocks</h2>
      {renderMarketTable("stocks")}
      <h2>Crypto</h2>
      {renderMarketTable("crypto")}
      <h2>Forex</h2>
      {renderMarketTable("forex")}
    </div>
  );
}
