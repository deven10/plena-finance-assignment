import { useMemo } from "react";
import { formatToUSD, stringToColor, useAppSelector } from "../utils";
import DonutChart from "./DonutChart";

export const PortfolioTotal = () => {
  const { list } = useAppSelector((state) => state.tokens);

  const total = useMemo(() => {
    const amount = list.reduce((acc, curr) => (acc += curr.value || 0), 0);
    return amount;
  }, [list]);

  const tokensList = useMemo(() => {
    const tokens = list.map((t) => {
      const value = t.value || 0;
      const percent = total > 0 ? (value / total) * 100 : 0;
      return { ...t, portfolioPercent: percent.toFixed(5) };
    });
    return tokens;
  }, [list, total]);

  return (
    <div className="bg-[#27272a] px-4 md:px-6 py-4 md:py-5 m-0 md:m-8 rounded-lg flex flex-col md:flex-row gap-6 md:gap-4 justify-between">
      <div className="flex flex-1 flex-col gap-5 md:gap-3 justify-between">
        <div className="flex flex-col gap-3">
          <p className="text-[#A1A1AA] text-[14px] m-0">Portfolio Total</p>
          <p className="text-[#F4F4F5] text-4xl md:text-5xl m-0 font-medium">
            {formatToUSD(total)}
          </p>
        </div>
        <p className="text-[#A1A1AA] text-[14px] m-0">
          Last updated at {localStorage.getItem("lastUpdated")}
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <p className="text-[#A1A1AA] text-[14px] m-0">Portfolio Total</p>
        {tokensList.length > 0 ? (
          <div className="flex flex-col justify-center items-center sm:flex-row gap-5 flex-1">
            <DonutChart />
            <div className="flex flex-col gap-4 text-[14px] flex-2 w-full text-[#A1A1AA]">
              {tokensList.map((token) => (
                <div
                  key={token.id}
                  className="flex justify-between gap-12"
                  style={{ color: stringToColor(token.name) }}
                >
                  <p>
                    {token.name} ({token.symbol.toUpperCase()})
                  </p>
                  <p>{token.portfolioPercent}%</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p>Add New Tokens to your Portfolio</p>
        )}
      </div>
    </div>
  );
};
