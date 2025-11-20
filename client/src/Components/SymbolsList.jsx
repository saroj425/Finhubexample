import { useEffect, useState } from "react";
import axios from "axios";

export default function SymbolsList({ market }) {
  const [symbols, setSymbols] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSymbols() {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:5000/symbols/${market}`);
        setSymbols(res.data);
      } catch (err) {
        console.error(err);
        setSymbols([]);
      }
      setLoading(false);
    }

    fetchSymbols();
  }, [market]);

  if (loading) return <p>Loading {market} symbols...</p>;
  if (symbols.length === 0) return <p>No symbols found for {market}.</p>;

  return (
    <div>
      <h2>{market.toUpperCase()} Symbols</h2>
      <ul>
        {symbols.map((s) => (
          <li key={s.ticker}>
            <strong>{s.ticker}</strong> — {s.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
