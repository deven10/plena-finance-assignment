import axios from "axios";

// Create an Axios instance
const api = axios.create({
  baseURL: "https://api.coingecko.com/api/v3",
  headers: {
    // "x-cg-demo-api-key": process.env.REACT_APP_API_KEY,
    "x-cg-demo-api-key": import.meta.env.VITE_API_KEY,
  },
});

export default api;
