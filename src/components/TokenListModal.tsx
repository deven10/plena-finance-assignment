import React, { useMemo, useState } from "react";
import {
  Modal,
  Box,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  TextField,
  CircularProgress,
} from "@mui/material";
import InfiniteScroll from "react-infinite-scroll-component";
import { useDebounce } from "../hooks/useDebounce";
import plusMinus from "../assets/plus-mini.svg";
import star from "../assets/star.svg";
import checkedCircle from "../assets/check_circle.svg";
import api from "../config/api";
import { setTokens, type Token } from "../store/features/tokensSlice";
import { useAppDispatch, useAppSelector } from "../utils";

interface CoinSearchResult {
  id: string;
  name: string;
  symbol: string;
  market_cap_rank: number | null;
  thumb: string;
  large: string;
}

export interface CoinMarket {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  sparkline_in_7d?: {
    price: number[];
  };
}

const MultiSelectModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [options, setOptions] = useState<Token[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { list } = useAppSelector((state) => state.tokens);

  const tokenIds = useMemo(
    () => new Set(list.map((token) => token.id)),
    [list]
  );

  const handleClear = () => {
    setSelected([]);
    setSearch("");
    setOptions([]);
    setPage(1);
    setHasMore(true);
  };

  const handleToggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const response = await api.get("/coins/markets", {
        params: {
          vs_currency: "usd",
          order: "market_cap_desc",
          ids: selected.join(","),
          sparkline: true,
        },
      });
      if (response.status === 200) {
        const tokenList = response.data.map((d: CoinMarket) => ({
          ...d,
          holdings: 1,
          sparkline: d.sparkline_in_7d?.price ?? [],
          value: 1 * d.current_price,
          price: d.current_price,
          priceChangePercent24H: d.price_change_percentage_24h,
        }));
        dispatch(setTokens([...list, ...tokenList]));
        setOpen(false);
        handleClear();
      } else {
        alert("Something went wrong, try again later!");
      }
    } catch (e) {
      console.log("Error: ", e);
    } finally {
      setIsSaving(false);
    }
  };

  const debouncedSearch = useDebounce((val: string) => {
    setSearch(val);
    setPage(1);
    fetchTokenList(1, val, true);
  }, 300);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    debouncedSearch(e.target.value);
  };

  const fetchTokenList = async (
    pageNum: number,
    query: string = "",
    replace: boolean = false
  ) => {
    try {
      setIsLoading(true);
      if (query) {
        // const response = await api.get("/search/trending");
        const response = await api.get("/search", { params: { query } });
        const coins: Token[] = (response.data.coins as CoinSearchResult[]).map(
          (c) => ({
            id: c.id,
            name: c.name,
            image: c.large,
            symbol: c.symbol.toUpperCase(),
          })
        );

        const filteredCoins = coins.filter((token) => !tokenIds.has(token.id));
        setOptions(filteredCoins);
        setHasMore(false);
      } else {
        const response = await api.get("/coins/markets", {
          params: {
            vs_currency: "usd",
            order: "market_cap_desc",
            per_page: 30,
            page: pageNum,
            sparkline: true,
          },
        });
        const data: Token[] = (response.data as CoinMarket[]).map((c) => ({
          id: c.id,
          name: c.name,
          image: c.image,
          symbol: c.symbol.toUpperCase(),
        }));
        const filteredCoins = data.filter((token) => !tokenIds.has(token.id));
        setOptions((prev) =>
          replace ? filteredCoins : [...prev, ...filteredCoins]
        );
        setHasMore(data.length > 0);
        setPage(pageNum + 1);
      }
    } catch (err) {
      console.error(err);
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMoreData = () => {
    if (!search) fetchTokenList(page);
  };

  return (
    <div>
      <button
        onClick={() => {
          setOpen(true);
          fetchTokenList(1);
        }}
        className="flex gap-2 bg-[#A9E851] text-[#18181B] rounded-lg px-3 py-2"
      >
        <img src={plusMinus} loading="eager" /> Add Token
      </button>

      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          handleClear();
        }}
      >
        <Box
          sx={{
            position: "absolute" as const,
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "#27272a",
            border: "1px solid #ffffff33",
            height: "70vh",
            display: "flex",
            flexDirection: "column",
            boxShadow:
              "rgba(0, 0, 0, 0.5) 0px 14px 28px, rgba(0, 0, 0, 0.5) 0px 10px 10px",
          }}
          className="w-4/5 lg:w-2/4 rounded-lg"
        >
          <TextField
            placeholder="Search tokens (e.g. ETH, SOL)..."
            size="small"
            onChange={handleSearchChange}
            sx={{
              input: { color: "white" },
              "& .MuiOutlinedInput-root": {
                "& fieldset": { border: "0" },
                "&:hover fieldset": { border: "0" },
              },
              padding: "8px 12px",
            }}
          />

          <Box
            id="scrollableDiv"
            sx={{
              flex: 1,
              overflow: "auto",
              borderTop: "1px solid #ffffff33",
              borderBottom: "1px solid #ffffff33",
              padding: "4px 8px",
            }}
          >
            {isLoading && options.length <= 0 ? (
              <p className="p-5">Loading...</p>
            ) : options.length > 0 ? (
              <InfiniteScroll
                dataLength={options.length}
                next={fetchMoreData}
                hasMore={hasMore}
                loader={<p style={{ color: "white" }}>Loading...</p>}
                scrollableTarget="scrollableDiv"
              >
                <List>
                  <ListItemText
                    primary={`Trending`}
                    primaryTypographyProps={{
                      style: { color: "#A1A1AA", padding: "0px 16px" },
                    }}
                  />
                  {options.map((option) => (
                    <ListItem
                      key={option.id}
                      disableGutters
                      onClick={() => handleToggle(option.id)}
                      sx={{
                        cursor: "pointer",
                        backgroundColor: selected.includes(option.id)
                          ? "#A9E8510F"
                          : "transparent",
                        borderRadius: 1,
                        px: 2,
                        py: 1,
                        "&:hover": {
                          backgroundColor: selected.includes(option.id)
                            ? "#A9E8510F"
                            : "#212124",
                        },
                      }}
                    >
                      {option.image && (
                        <img
                          src={option.image}
                          height={20}
                          width={20}
                          className="mr-3"
                        />
                      )}
                      <ListItemText
                        primary={`${option.name} (${option.symbol})`}
                        primaryTypographyProps={{ style: { color: "white" } }}
                      />
                      {selected.includes(option.id) ? (
                        <span className="flex gap-2">
                          <img height={20} width={20} src={star} />
                          <img height={20} width={20} src={checkedCircle} />
                        </span>
                      ) : (
                        <Checkbox
                          checked={selected.includes(option.id)}
                          icon={
                            <span
                              style={{
                                width: 16,
                                height: 16,
                                borderRadius: "50%",
                                border: "1px solid white",
                                display: "inline-block",
                              }}
                            />
                          }
                          checkedIcon={<span />}
                          sx={{ padding: 0.5 }}
                        />
                      )}
                    </ListItem>
                  ))}
                </List>
              </InfiniteScroll>
            ) : (
              <p className="p-5">No Data Found!</p>
            )}
          </Box>
          <Box
            display="flex"
            justifyContent="flex-end"
            alignItems={"center"}
            gap={2}
            className="bg-[#27272a] px-5 py-4"
          >
            {isSaving && (
              <CircularProgress
                color="inherit"
                className="loaderIcon"
                size={15}
              />
            )}

            <button
              onClick={handleSave}
              disabled={selected.length === 0 || isSaving}
              className="flex gap-2 bg-[#A9E851] border border-[#ffffff33] text-[#18181B] text-[14px] rounded-lg px-3 py-2 disabled:bg-[#27272a] disabled:text-[#A1A1AA] disabled:cursor-not-allowed"
            >
              Add to Wishlist
            </button>
          </Box>
        </Box>
      </Modal>
    </div>
  );
};

export default MultiSelectModal;
