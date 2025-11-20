import axios from "axios";
import { useEffect, useState } from "react";

export default function Markets() {
  const [data, setData] = useState(null);

  useEffect(() => {
    async function load() {
      const res = await axios.get("http://localhost:5000/all-markets");
      setData(res.data);
    }
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!data) return <p>Loading...</p>;

  return (
    <div>
      <h2>Stocks</h2>
      {data.stocks.map((s) => (
        <p key={s.symbol}>
          {s.symbol} — {s.price} — {s.change}%
        </p>
      ))}

      <h2>Crypto</h2>
      {data.crypto.map((c) => (
        <p key={c.symbol}>
          {c.symbol} — {c.price} — {c.change}%
        </p>
      ))}

      <h2>Forex</h2>
      {data.forex.map((f) => (
        <p key={f.symbol}>
          {f.symbol} — {f.price} — {f.change}%
        </p>
      ))}
    </div>
  );
}
