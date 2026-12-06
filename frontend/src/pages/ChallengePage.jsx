import { useEffect,useState } from 'react';
import { request } from '../services/api.js';
import './PlannerPage.css';
function shareText(challenge,result) {
    return `FitDich AMRAP #${challenge.id} – ${challenge.name}\nWoche ab ${result.weekStart} (Europe/Berlin)\n${challenge.durationSeconds/60} Minuten\n${challenge.exercises.map(e => `${e.repetitions} ${e.name} ${e.description ? `(${e.description})` : ''}`.trim()).join('\n')}\nScore: ${result.rounds} vollständige Runden`;
}
export default function ChallengePage() {
    const [challenge,setChallenge] = useState(null);
    const [results,setResults] = useState([]);
    const [rounds,setRounds] = useState('');
    const [loading,setLoading] = useState(true);
    const [saving,setSaving] = useState(false);
    const [error,setError] = useState('');
    const [message,setMessage] = useState('');
    const [share,setShare] = useState('');
    const [historyError,setHistoryError] = useState('');
    useEffect(() => {
        const controller = new AbortController();
        async function load() {
            try {
                const current = await request('/api/challenges/current',{signal:controller.signal});
                setChallenge(current);
                try {setResults(await request(`/api/challenges/${current.id}/results`,{signal:controller.signal}));}
                catch(e) {if (!controller.signal.aborted) setHistoryError(e.message);}
            } catch(e) {if (!controller.signal.aborted) setError(e.message);}
            finally {if (!controller.signal.aborted) setLoading(false);}
        }
        load(); return () => controller.abort();
    },[]);
    async function submit(event) {
        event.preventDefault(); setError(''); setMessage('');
        const score = Number(rounds);
        if (rounds.trim() === '' || !Number.isSafeInteger(score) || score < 0) {setError('Bitte eine nichtnegative ganze Rundenzahl eingeben.');return;}
        setSaving(true);
        try {
            const result = await request(`/api/challenges/${challenge.id}/results`,{method:'POST',body:{weekStart:challenge.weekStart,rounds:score}});
            setResults(previous => [result,...previous]); setRounds(''); setShare(shareText(challenge,result)); setMessage('Ergebnis gespeichert.');
        } catch(e) {setError(e.message);} finally {setSaving(false);}
    }
    async function copy(result) {
        const text = shareText(challenge,result); setShare(text); setMessage('');
        try {await navigator.clipboard.writeText(text);setMessage('Ergebnis kopiert.');}
        catch {setMessage('Automatisches Kopieren nicht möglich. Kopiere den Text manuell.');}
    }
    return <section className="planner-page"><h1>Wöchentliche AMRAP-Challenge</h1>
        <p>Absolviere innerhalb der vorgegebenen Zeit möglichst viele vollständige Runden. Trainiere nur im eigenen Leistungsbereich; unterbrich bei Beschwerden.</p>
        {loading && <p role="status">Challenge wird geladen …</p>}
        {error && <p role="alert" className="planner-error">{error}</p>}
        {!loading && challenge && <>
            <article className="planner-panel"><h2>{challenge.name}</h2><p>Woche ab {challenge.weekStart} · {challenge.durationSeconds/60} Minuten</p>
                <ol>{challenge.exercises.map(e => <li key={e.position}>{e.repetitions} {e.name} {e.description && `(${e.description})`}</li>)}</ol>
                <p>Die Reihenfolge gilt für jede Runde. Nur vollständige Runden zählen. Cindy ist ein CrossFit-Benchmark, die anderen Workouts sind FitDich-Varianten.</p>
            </article>
            <form className="planner-panel challenge-form" onSubmit={submit} noValidate><h2>Ergebnis erfassen</h2><label>Vollständige Runden <input type="number" min="0" step="1" required value={rounds} disabled={saving} onChange={event => setRounds(event.target.value)}/></label><button className="planner-submit" disabled={saving}>{saving ? 'Speichert …' : 'Ergebnis speichern'}</button></form>
            {message && <p role="status">{message}</p>}
            {share && <section className="planner-panel"><h2>Ergebnis teilen</h2><textarea aria-label="Ergebnis zum Kopieren" rows={8} readOnly value={share}/></section>}
            <section className="planner-panel"><h2>Deine Historie für {challenge.name}</h2>{historyError && <p role="alert">{historyError}</p>}{!results.length && !historyError && <p>Noch keine Ergebnisse.</p>}
                {results.map(r => <div key={r.id} className="challenge-result"><span>Woche ab {r.weekStart}: <strong>{r.rounds} Runden</strong> · {new Date(r.createdAt).toLocaleString('de-DE')}</span><button className="secondary-button" onClick={() => copy(r)}>Ergebnis kopieren</button></div>)}
            </section>
        </>}
    </section>;
}
