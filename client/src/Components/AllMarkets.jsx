import React, { useEffect, useState } from "react";
import axios from "axios";

const AllMarkets = () => {
  const [data, setData] = useState({ stocks: [], forex: {}, crypto: {} });

  const loadData = async () => {
    const res = await axios.get("http://localhost:5000/all-markets");
    setData(res.data);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <h2>📊 Market Terminal</h2>

      <table border="1" width="100%">
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Type</th>
            <th>Price</th>
            <th>Change %</th>
            <th>High</th>
            <th>Low</th>
            <th>Volume</th>
          </tr>
        </thead>

        <tbody>
          {/* STOCKS */}
          {data.stocks?.slice(0, 100).map((s) => (
            <tr key={s.ticker}>
              <td>{s.ticker}</td>
              <td>Stock</td>
              <td>{s.day.c}</td>
              <td>{s.todaysChangePerc?.toFixed(2)}%</td>
              <td>{s.day.h}</td>
              <td>{s.day.l}</td>
              <td>{s.day.v}</td>
            </tr>
          ))}

          {/* CRYPTO */}
          {Object.values(data.crypto).map((c) => (
            <tr key={c.symbol}>
              <td>{c.symbol}</td>
              <td>Crypto</td>
              <td>{c.price}</td>
              <td>{c.change}%</td>
              <td>{c.high}</td>
              <td>{c.low}</td>
              <td>{c.volume}</td>
            </tr>
          ))}

          {/* FOREX */}
          {Object.values(data.forex).map((f) => (
            <tr key={f.symbol}>
              <td>{f.symbol}</td>
              <td>Forex</td>
              <td>{f.price}</td>
              <td>-</td>
              <td>-</td>
              <td>-</td>
              <td>-</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AllMarkets;
