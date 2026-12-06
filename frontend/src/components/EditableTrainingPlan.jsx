import { useState } from 'react';
import TrainingPlanView from './TrainingPlanView.jsx';
import { savePlan } from '../services/trainingPlanApi.js';

const LEVELS = {BEGINNER:'Anfänger',INTERMEDIATE:'Fortgeschritten',ATHLETE:'Athlet'};
const GOALS = {HYPERTROPHY:'Hypertrophie',STRENGTH:'Maximalkraft',ENDURANCE:'Kraftausdauer'};
export default function EditableTrainingPlan({ plan,onChange,onSaved }) {
    const [saving,setSaving] = useState(false);
    const [message,setMessage] = useState('');
    const [error,setError] = useState('');
    function replace(weekday,position,next) {
        setMessage(''); setError('');
        onChange({...plan,days:plan.days.map(day => day.weekday !== weekday ? day : {...day,exercises:day.exercises.map(e => e.position !== position ? e : {...e,exerciseId:next.id,name:next.name,muscleGroup:next.muscleGroup})})});
    }
    async function save() {
        setSaving(true); setError(''); setMessage('');
        try {
            const saved = await savePlan(plan);
            onChange(saved); onSaved?.(saved); setMessage('Trainingsplan gespeichert.');
        } catch (error) { setError(error.message); }
        finally { setSaving(false); }
    }
    return <>
        <section className="planner-panel">
            <button type="button" className="planner-submit" disabled={saving} onClick={save}>{saving ? 'Speichert …' : plan.id ? 'Änderungen speichern' : 'Trainingsplan speichern'}</button>
            <p>Übungen lassen sich innerhalb ihrer Äquivalenzgruppe tauschen. Änderungen werden erst beim Speichern dauerhaft übernommen.</p>
            {message && <p role="status">{message}</p>}{error && <p role="alert" className="planner-error">{error}</p>}
        </section>
        <TrainingPlanView plan={plan} levelLabel={LEVELS[plan.level]} goalLabel={GOALS[plan.goal]} onReplace={replace} disabled={saving}/>
    </>;
}
