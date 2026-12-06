import { useState } from 'react';
import { getAlternatives } from '../services/trainingPlanApi.js';

export default function ExerciseSwap({ exercise,onReplace,disabled }) {
    const [alternatives,setAlternatives] = useState(null);
    const [loading,setLoading] = useState(false);
    const [error,setError] = useState('');
    async function load() {
        setLoading(true); setError('');
        try { setAlternatives(await getAlternatives(exercise.exerciseId)); }
        catch (error) { setError(error.message); }
        finally { setLoading(false); }
    }
    return <div className="swap-control">
        {alternatives === null ? <button type="button" className="secondary-button" disabled={disabled || loading} onClick={load}>{loading ? 'Lädt …' : 'Tauschen'}</button> : alternatives.length === 0 ? <span>Keine Alternative</span> : <select aria-label={`Alternative für ${exercise.name}`} value="" disabled={disabled} onChange={event => {
            const next = alternatives.find(e => e.id === Number(event.target.value));
            if (next) { onReplace(next); setAlternatives(null); }
        }}><option value="">Alternative wählen</option>{alternatives.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select>}
        {error && <p role="alert" className="planner-error">{error}</p>}
    </div>;
}
