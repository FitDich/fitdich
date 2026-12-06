import { useState } from 'react';
import { request } from '../services/api.js';
import '../pages/PlannerPage.css';
export default function ExerciseCard({ exercise }) {
    const [info,setInfo] = useState(null);
    const [loading,setLoading] = useState(false);
    const [error,setError] = useState('');
    async function loadInfo() {
        setLoading(true);setError('');
        try {setInfo(await request(`/api/exercises/${exercise.id}/info`));}
        catch(e) {setError(e.message);} finally {setLoading(false);}
    }
    return <article className="exercise-card">
        <h2>{exercise.name}</h2><p>{exercise.muscleGroup}</p>
        <span className="exercise-type">{exercise.isDefault ? 'Standardübung' : 'Alternativübung'}</span>
        {exercise.description && <p>{exercise.description}</p>}
        <p><button className="secondary-button" disabled={loading} onClick={loadInfo}>{loading ? 'Sucht …' : 'Wikipedia-Artikel suchen'}</button></p>
        {error && <p role="alert">{error}</p>}
        {info && <div><p>Weiterführende Artikel (Wikipedia, externe Quelle):</p>{info.length ? <ul>{info.map(item => <li key={item.url}><a href={item.url} target="_blank" rel="noreferrer">{item.title}</a></li>)}</ul> : <p>Keine passenden Artikel gefunden.</p>}</div>}
    </article>;
}
