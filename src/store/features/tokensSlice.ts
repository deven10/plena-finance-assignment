import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface Token {
  id: string;
  name: string;
  symbol: string;
  image: string;
  holdings?: number;
  price?: number;
  priceChangePercent24H?: number;
  sparkline?: number[];
  value?: number;
}

interface TokensState {
  list: Token[];
}

const initialState: TokensState = {
  list: JSON.parse(localStorage.getItem("tokensData") || "[]"),
};

const tokensSlice = createSlice({
  name: "tokens",
  initialState,
  reducers: {
    setTokens: (state, action: PayloadAction<Token[]>) => {
      state.list = action.payload;
    },
  },
});

export const { setTokens } = tokensSlice.actions;
export default tokensSlice.reducer;
