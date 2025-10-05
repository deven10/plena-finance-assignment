import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  // TablePagination,
  IconButton,
  Menu,
  MenuItem,
} from "@mui/material";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import { useState } from "react";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import { styled } from "@mui/material/styles";
import editIcon from "../assets/pencil-square.svg";
import removeIcon from "../assets/trash.svg";
import {
  formatPercentage,
  formatToUSD,
  useAppDispatch,
  useAppSelector,
} from "../utils";
import { setTokens, type Token } from "../store/features/tokensSlice";
import TablePagination from "./TablePagination";

const columns = [
  { id: "token", label: "Token" },
  { id: "current_price", label: "Price" },
  { id: "price_change_percentage_24h", label: "24h %" },
  { id: "sparkline", label: "Sparkline (7d)" },
  { id: "holdings", label: "Holdings" },
  { id: "value", label: "Value" },
  { id: "actions", label: "" },
];

const StyledTableCell = styled(TableCell)(() => ({
  color: "#f9fafb",
  border: "0",
}));

const StyledTableRow = styled(TableRow)(() => ({}));

export default function WatchlistTable() {
  const dispatch = useAppDispatch();
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuRow, setMenuRow] = useState<number | null>(null);
  const [editRow, setEditRow] = useState<number | null>(null);

  const { list: data } = useAppSelector((state) => state.tokens);
  console.log("tokensList: ", data);

  const handleChangePage = (_: unknown, newPage: number) => setPage(newPage);

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLButtonElement>,
    rowIndex: number
  ) => {
    setAnchorEl(event.currentTarget);
    setMenuRow(rowIndex);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuRow(null);
  };

  const handleHoldingsChange = (rowIndex: number, value: string) => {
    const newData: Token[] = data.map((token, index) => {
      if (index !== rowIndex) return token;
      const holdings = parseFloat(value) || 0;
      return {
        ...token,
        holdings,
        value: holdings * (token.price ?? 0),
      };
    });
    dispatch(setTokens(newData));
  };

  const removeToken = (tokenId: string) => {
    const updatedTokens = data.filter((token) => token.id !== tokenId);
    dispatch(setTokens(updatedTokens));
  };

  return (
    <Paper
      sx={{
        width: "100%",
        overflow: "hidden",
        bgcolor: "#212124",
        border: "1px solid #ffffff33",
        borderRadius: "8px",
      }}
    >
      <TableContainer>
        <Table>
          <TableHead
            sx={{
              backgroundColor: "#27272a",
              borderBottom: "1px solid #ffffff33",
            }}
          >
            <TableRow>
              {columns.map((col) => (
                <StyledTableCell
                  key={col.id}
                  sx={{
                    minWidth: 120,
                    color: "#A1A1AA",
                    fontSize: "14px",
                  }}
                >
                  {col.label}
                </StyledTableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody
            sx={{
              borderBottom: "1px solid #ffffff33",
            }}
          >
            {data
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((row, rIndex) => (
                <StyledTableRow
                  key={rIndex}
                  sx={{
                    "&:hover": {
                      backgroundColor: "#27272a",
                    },
                  }}
                >
                  {columns.map((col) => {
                    const sparkline = row.sparkline || [];
                    const first = sparkline[0];
                    const last = sparkline[sparkline.length - 1];

                    let lineColor = "gray";
                    if (last > first) lineColor = "green";
                    else if (last < first) lineColor = "red";

                    return (
                      <StyledTableCell key={col.id}>
                        {col.id === "token" ? (
                          <>
                            <span className="flex gap-3 items-center">
                              <img
                                src={row.image}
                                loading="lazy"
                                height={15}
                                width={30}
                              />
                              <p>
                                {row.name}{" "}
                                <span className="text-[#A1A1AA]">
                                  ({row.symbol.toUpperCase()})
                                </span>
                              </p>
                            </span>
                          </>
                        ) : col.id === "current_price" ? (
                          <>
                            <span className="text-[#A1A1AA]">
                              {formatToUSD(row.price || 0)}
                            </span>
                          </>
                        ) : col.id === "price_change_percentage_24h" ? (
                          <>
                            <span className="text-[#A1A1AA]">
                              {formatPercentage(
                                row?.priceChangePercent24H || 0
                              )}
                            </span>
                          </>
                        ) : col.id === "sparkline" ? (
                          <>
                            <ResponsiveContainer width={100} height={40}>
                              <LineChart
                                data={sparkline.map((v, i) => ({ x: i, y: v }))}
                              >
                                <Line
                                  type="monotone"
                                  dataKey="y"
                                  stroke={lineColor}
                                  strokeWidth={2}
                                  dot={false}
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </>
                        ) : col.id === "holdings" ? (
                          editRow === rIndex ? (
                            <div className="flex items-center gap-2">
                              <input
                                onChange={(e) =>
                                  handleHoldingsChange(rIndex, e.target.value)
                                }
                                value={row.holdings}
                                type="number"
                                min={1}
                                placeholder="0.000"
                                className="bg-transparent text-gray-300 border border-lime-400 rounded-md px-3 py-2 w-28
                   shadow-[0_0_6px_2px_#a3e63580] outline-none transition duration-200"
                              />
                              <button
                                onClick={() => {
                                  setEditRow(null);
                                }}
                                className="bg-lime-400 hover:bg-lime-500 text-black font-medium px-3 py-2 rounded-md 
                   shadow-md transition duration-200"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <span
                              onClick={() => setEditRow(rIndex)}
                              style={{ cursor: "pointer" }}
                            >
                              {row.holdings}
                            </span>
                          )
                        ) : col.id === "value" ? (
                          <>{formatToUSD(row.value || 0)}</>
                        ) : col.id === "actions" ? (
                          <>
                            <IconButton
                              onClick={(e) => handleMenuOpen(e, rIndex)}
                            >
                              <MoreHorizIcon sx={{ color: "#A1A1AA" }} />
                            </IconButton>
                            {menuRow === rIndex && (
                              <Menu
                                anchorEl={anchorEl}
                                open={Boolean(anchorEl)}
                                onClose={handleMenuClose}
                                PaperProps={{
                                  sx: {
                                    backgroundColor: "#27272a",
                                  },
                                }}
                              >
                                <MenuItem
                                  onClick={() => {
                                    setEditRow(rIndex);
                                    handleMenuClose();
                                  }}
                                  className="flex gap-2"
                                  sx={{
                                    "&:hover": {
                                      backgroundColor: "#27272a",
                                    },
                                    color: "#A1A1AA",
                                    fontSize: "14px",
                                    borderBottom: "1px solid #ffffff33",
                                    paddingBottom: "8px",
                                  }}
                                >
                                  <img src={editIcon} loading="eager" /> Edit
                                  Holdings
                                </MenuItem>
                                <MenuItem
                                  onClick={() => {
                                    removeToken(row.id);
                                    handleMenuClose();
                                  }}
                                  className="flex gap-2"
                                  sx={{
                                    "&:hover": {
                                      backgroundColor: "#27272a", // hover color
                                    },
                                    color: "#FDA4AF",
                                    fontSize: "14px",
                                  }}
                                >
                                  <img src={removeIcon} loading="eager" />
                                  Remove
                                </MenuItem>
                              </Menu>
                            )}
                          </>
                        ) : (
                          row[col.id as keyof typeof row]
                        )}
                      </StyledTableCell>
                    );
                  })}
                </StyledTableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        page={page}
        rowsPerPage={rowsPerPage}
        count={data.length}
        onPageChange={handleChangePage}
      />
    </Paper>
  );
}
