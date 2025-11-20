import { useEffect, useState } from "react";
import axios from "axios";

export default function App() {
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
              // Find old price
              const oldItem = prevData[market].find((p) => p.symbol === item.symbol);

              return {
                ...item,
                price: item.price || (oldItem ? oldItem.price : 0), // keep old if new missing
                change: item.change || (oldItem ? oldItem.change : 0),
              };
            });

            // Also keep symbols that are missing in new fetch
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

  return (
    <div>
      <h1>Markets Dashboard</h1>
      {["stocks", "crypto", "forex"].map((market) => (
        <div key={market}>
          <h2>{market.toUpperCase()}</h2>
          <table>
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Price</th>
                <th>% Change</th>
              </tr>
            </thead>
            <tbody>
              {data[market].map((item) => (
                <tr key={item.symbol}>
                  <td>{item.symbol}</td>
                  <td>{item.price}</td>
                  <td>{item.change}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
