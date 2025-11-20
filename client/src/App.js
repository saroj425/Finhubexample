import { useEffect, useState } from "react";
import axios from "axios";
import LiveMarkets from "./Components/LiveMarkets";

export default function App() {
 
  return (
    <div>
      <LiveMarkets />
    </div>
  );
}
