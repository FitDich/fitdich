import { HttpError } from './errors.js';

// Optionale externe Wissensquelle, niemals Teil der Plangenerierung.
export async function searchExerciseInfo(name, fetcher = fetch) {
    const url = new URL('https://de.wikipedia.org/w/api.php');
    url.search = new URLSearchParams({action:'opensearch',search:name,limit:'3',namespace:'0',format:'json'});
    try {
        const response = await fetcher(url, {signal:AbortSignal.timeout(5000),headers:{'User-Agent':'FitDich-StudentProject/0.1 (local educational application)'}});
        if (!response.ok) throw new Error('HTTP '+response.status);
        const data = await response.json();
        if (!Array.isArray(data?.[1]) || !Array.isArray(data?.[3])) throw new Error('Unexpected response');
        return data[1].flatMap((title,i) => {
            const link = data[3][i];
            if (typeof title !== 'string' || typeof link !== 'string' || !link.startsWith('https://de.wikipedia.org/wiki/')) return [];
            return [{title,url:link}];
        });
    } catch { throw new HttpError(503,'Wikipedia ist momentan nicht erreichbar. Die Trainingsplanung funktioniert weiterhin.'); }
}
