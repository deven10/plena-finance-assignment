import { useEffect } from "react";
import "./App.css";
import { Header } from "./components/Header";
import { PortfolioTotal } from "./components/PortfolioTotal";
import { Watchlist } from "./components/Watchlist";
import { getCurrentTimeFormatted, useAppSelector } from "./utils";

function App() {
  const { list } = useAppSelector((state) => state.tokens);

  useEffect(() => {
    localStorage.setItem("tokensData", JSON.stringify(list));
    localStorage.setItem("lastUpdated", getCurrentTimeFormatted());
  }, [list]);

  return (
    <>
      <Header />
      <PortfolioTotal />
      <Watchlist />
    </>
  );
}

export default App;
