import { request } from "./api.js";

export function getCurrentChallenge(signal) {
    return request("/api/challenges/current", { signal });
}

export function getChallengeResults(id, signal) {
    return request(`/api/challenges/${id}/results`, { signal });
}

export function saveChallengeResult(id, input) {
    return request(`/api/challenges/${id}/results`, {
        method: "POST",
        body: input,
    });
}
