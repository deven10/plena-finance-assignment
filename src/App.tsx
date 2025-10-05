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

// -----------------------------

// import { WagmiConfig } from 'wagmi';
// import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
// import { wagmiClient, chains } from './wagmiConfig'; // Adjust the import path as needed

// function App() {
//   return (
//     <WagmiConfig client={wagmiClient}>
//       <RainbowKitProvider chains={chains}>
//         {/* Your app components */}
//       </RainbowKitProvider>
//     </WagmiConfig>
//   );
// }

// export default App;
