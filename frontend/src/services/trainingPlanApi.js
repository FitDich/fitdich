import { request } from './api.js';
export async function generateTrainingPlan(input) {
    const data = await request('/api/plans/generate',{method:'POST',body:input});
    if (!Array.isArray(data.days) || !data.days.length || !data.days.every(day => Array.isArray(day.exercises)) || !data.metrics || !Array.isArray(data.explanations)) {
        throw new Error('Das Backend hat keinen gültigen Trainingsplan zurückgegeben.');
    }
    return data;
}
export const getAlternatives = id => request(`/api/exercises/${id}/alternatives`);
export const getPlans = signal => request('/api/plans',{signal});
export const getPlan = (id,signal) => request(`/api/plans/${id}`,{signal});
export function savePlan(plan) {
    if (plan.id) return request(`/api/plans/${plan.id}`,{method:'PUT',body:{exercises:plan.days.flatMap(day => day.exercises.map(e => ({id:e.id,exerciseId:e.exerciseId})))}});
    return request('/api/plans',{method:'POST',body:{level:plan.level,goal:plan.goal,daysPerWeek:plan.daysPerWeek,substitutions:plan.days.flatMap(day => day.exercises.map(e => ({weekday:day.weekday,position:e.position,exerciseId:e.exerciseId})))}});
}
