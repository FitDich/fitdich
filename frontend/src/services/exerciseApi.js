import { request } from "./api.js";

export function getExercises(signal) {
    return request("/api/exercises", { signal });
}

export function getAlternatives(id) {
    return request(`/api/exercises/${id}/alternatives`);
}
