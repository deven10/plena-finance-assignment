import star from "../assets/star.svg";
import reload from "../assets/reload.svg";
import WatchlistTable from "./WatchlistTable";
import MultiSelectModal, { type CoinMarket } from "./TokenListModal";
import { useAppDispatch, useAppSelector } from "../utils";
import api from "../config/api";
import { useState } from "react";
import { CircularProgress } from "@mui/material";
import { setTokens } from "../store/features/tokensSlice";

export const Watchlist = () => {
  const dispatch = useAppDispatch();
  const { list } = useAppSelector((state) => state.tokens);
  const [loading, setLoading] = useState(false);

  const updateTokenPrices = async () => {
    try {
      if (list.length > 0) {
        setLoading(true);

        const ids = list.map((token) => token.id).join(",");
        const response = await api.get("/coins/markets", {
          params: {
            vs_currency: "usd",
            order: "market_cap_desc",
            ids,
            sparkline: true,
          },
        });

        if (response.status === 200) {
          const tokenList = response.data.map((d: CoinMarket) => {
            const oldData = list.find((token) => token.id === d.id);

            const updatedData = {
              ...d,
              holdings: oldData?.holdings || 1,
              sparkline: d.sparkline_in_7d?.price ?? [],
              value: (oldData?.holdings || 1) * d.current_price,
              price: d.current_price,
              priceChangePercent24H: d.price_change_percentage_24h,
            };
            return updatedData;
          });
          dispatch(setTokens(tokenList));
        } else {
          alert("Something went wrong, try again later!");
        }
      }
    } catch (e) {
      console.log("Error: ", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-3 md:px-0 py-4 md:py-3 m-0 mt-4 md:m-8">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <img src={star} loading="eager" />
          <p className="m-0 text-[#F4F4F5] font-medium tracking-wide">
            Watchlist
          </p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => updateTokenPrices()}
            className="flex gap-2 items-center bg-[#27272a] rounded-lg px-3 py-2"
            disabled={list.length <= 0 || loading}
          >
            {loading ? (
              <CircularProgress
                color="inherit"
                className="loaderIcon"
                size={15}
              />
            ) : (
              <img src={reload} loading="eager" />
            )}

            <span className="hidden sm:contents">Refresh Prices</span>
          </button>
          <MultiSelectModal />
        </div>
      </div>
      {list.length > 0 ? (
        <WatchlistTable />
      ) : (
        <p>No Tokens found, Add New Tokens to your Watchlist.</p>
      )}
    </div>
  );
};
