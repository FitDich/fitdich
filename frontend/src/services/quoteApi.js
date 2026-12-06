import { request } from "./api.js";

export function getDailyQuote(signal) {
    return request("/api/quote", { signal });
}
