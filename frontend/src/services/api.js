export async function request(path, {method = 'GET',body,signal} = {}) {
    let response;
    try {
        response = await fetch(path,{method,signal,...(body === undefined ? {} : {headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
    } catch (error) {
        if (error.name === 'AbortError') throw error;
        throw new Error('Das Backend ist momentan nicht erreichbar.');
    }
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.message || `Anfrage fehlgeschlagen (HTTP ${response.status}).`);
    if (data === null) throw new Error('Ungültige Serverantwort.');
    return data;
}
