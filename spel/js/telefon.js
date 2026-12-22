// Broar till telefonen: Capacitor-tillägg och statistiken. På webben finns inga tillägg och allt nedan blir tomt.
export const FRAGA = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
export const iApp = () => !!window.Capacitor?.isNativePlatform?.();
export const tillagg = (namn) => (iApp() && window.Capacitor.Plugins?.[namn]) || null;
export const stat = (namn, falt) => { try { window.stats8?.h(namn, falt); } catch { /* mätningen får aldrig störa */ } };
export const stat8 = (metod, ...a) => { try { const s = window.stats8; if (typeof s?.[metod] === 'function') s[metod](...a); } catch { /* som ovan */ } };
export const minne = { las(k, f = null) { try { return JSON.parse(localStorage.getItem('waterpark.' + k)) ?? f; } catch { return f; } }, spara(k, v) { try { localStorage.setItem('waterpark.' + k, JSON.stringify(v)); return true; } catch { return false; } } };
export const oppna = (url) => { try { window.open(url, '_blank'); } catch { /* spärrat */ } };
export function skaka(styrka = 8) { try { navigator.vibrate?.(styrka); } catch { /* finns inte på iPhone */ } }
