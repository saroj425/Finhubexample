import React, { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
import "./terminal.css";

const socket = io("http://localhost:5000");

const StockTerminal = ({ symbol }) => {
  const [price, setPrice] = useState(null);
  const [prev, setPrev] = useState(null);
  const [spark, setSpark] = useState([]);
  const [tape, setTape] = useState([]);
  const flashRef = useRef(null);

  useEffect(() => {
    socket.emit("subscribe", symbol);

    // Receive trade updates from Node backend
    socket.on("trade-update", (trade) => {
      if (trade.s !== symbol) return;
      setPrev(price);
      setPrice(trade.p);

      // sparkle
      setSpark((prev) => [...prev.slice(-49), trade.p]);

      // tape
      setTape((prev) => [
        {
          price: trade.p,
          vol: trade.v,
          time: new Date(trade.t).toLocaleTimeString(),
        },
        ...prev.slice(0, 50),
      ]);

      // flash animation
      if (flashRef.current) {
        flashRef.current.className =
          trade.p > prev ? "flash-green" : "flash-red";

        setTimeout(() => {
          flashRef.current.className = "";
        }, 300);
      }
    });

    return () => {
      socket.emit("unsubscribe", symbol);
      socket.off("trade-update");
    };
  }, [symbol, price, prev]);

  return (
    <div className="terminal-container">
      <h2>{symbol}</h2>

      <h1 ref={flashRef} className="live-price">
        {price ? price.toFixed(2) : "--"}
      </h1>

      <div className="sparkline">
        <svg width="300" height="50">
          {spark.map((p, i) => (
            <circle key={i} cx={i * 6} cy={50 - p} r="2" fill="cyan" />
          ))}
        </svg>
      </div>

      <h3 style={{ marginTop: 10 }}>Live Trades</h3>
      <div className="tape">
        {tape.map((t, i) => (
          <div key={i} className="tape-item">
            <span>{t.time}</span>
            <span>{t.price.toFixed(2)}</span>
            <span>{t.vol}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StockTerminal;
