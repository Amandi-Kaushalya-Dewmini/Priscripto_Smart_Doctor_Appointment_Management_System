import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5000/api",
});
export default api;

// DEPRECATED — empty stub, not used.
// All API calls go through src/lib/api.js (Supabase) or src/lib/backendApi.js (Express).