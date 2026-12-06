import { useEffect,useState } from 'react';
import { getPlans,getPlan } from '../services/trainingPlanApi.js';
import EditableTrainingPlan from '../components/EditableTrainingPlan.jsx';
import { Link } from 'react-router';
import './PlannerPage.css';
const LEVELS = {BEGINNER:'Anfänger',INTERMEDIATE:'Fortgeschritten',ATHLETE:'Athlet'};
const GOALS = {HYPERTROPHY:'Hypertrophie',STRENGTH:'Maximalkraft',ENDURANCE:'Kraftausdauer'};
export default function PlansPage() {
    const [plans,setPlans] = useState([]);
    const [selected,setSelected] = useState(null);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState('');
    useEffect(() => {
        const controller = new AbortController();
        getPlans(controller.signal).then(setPlans).catch(e => {if (!controller.signal.aborted) setError(e.message);}).finally(() => {if (!controller.signal.aborted) setLoading(false);});
        return () => controller.abort();
    },[]);
    async function open(id) {
        setLoading(true); setError(''); setSelected(null);
        try { setSelected(await getPlan(id)); }
        catch(e) {setError(e.message);} finally {setLoading(false);}
    }
    return <section className="planner-page">
        <h1>Meine Trainingspläne</h1><p>Hier findest du deine lokal gespeicherten Trainingspläne.</p>
        {error && <p role="alert" className="planner-error">{error}</p>}
        {loading && <p role="status">Trainingspläne werden geladen …</p>}
        {!loading && !error && !plans.length && <p>Noch keine gespeicherten Pläne. <Link to="/planner">Jetzt einen erstellen.</Link></p>}
        <div className="saved-plans">{plans.map(p => <article key={p.id} className="planner-panel">
            <h2>Plan #{p.id} – {LEVELS[p.level]}</h2><p>{GOALS[p.goal]} · {p.daysPerWeek} Tage pro Woche</p><p>{new Date(p.createdAt).toLocaleString('de-DE')}</p>
            <button className="secondary-button" disabled={loading} onClick={() => open(p.id)}>Plan öffnen</button>
        </article>)}</div>
        {selected && <EditableTrainingPlan key={selected.id} plan={selected} onChange={next => setSelected(current => current === selected ? next : current)}/>}
    </section>;
}
