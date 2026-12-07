// Abonnement aux notifications depuis le navigateur.
//  - enablePush() : a appeler depuis un bouton (demande l'autorisation, abonne l'appareil).
//  - disablePush() : coupure voulue par la personne (memorisee : plus de reabonnement automatique).
//  - resyncPush() : a appeler a chaque ouverture, une fois la session connue. Renvoie l'abonnement au
//    serveur (base restauree, appareil renouvele) et le RECREE en silence si le navigateur l'a perdu
//    alors que l'autorisation est toujours accordee. Ne demande jamais rien.
// Se deconnecter ne desabonne pas le navigateur : ne pas appeler disablePush() au logout.
import { get, post } from './api.js';

const OFF = 'push_off';
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const flag = (v) => { try { if (v === undefined) return !!localStorage.getItem(OFF); v ? localStorage.setItem(OFF, '1') : localStorage.removeItem(OFF); } catch { /* stockage indisponible */ } return false; };
const sameKey = (sub, want) => { const have = sub.options && sub.options.applicationServerKey; return !have || (have.byteLength === want.length && new Uint8Array(have).every((b, i) => b === want[i])); };

export async function enablePush() {
  if (!supported()) throw new Error('Notifications non prises en charge sur cet appareil.');
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('Notifications refusées.');
  const reg = await navigator.serviceWorker.ready;
  const { key } = await get('push/key');
  const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(key) }));
  await post('push/subscribe', sub.toJSON());
  flag(false);
}

export async function disablePush() {
  flag(true);
  if (!supported()) return;
  const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
  if (!sub) return;
  await fetch('api/push/subscribe', { method: 'DELETE', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {});
  await sub.unsubscribe();
}

export async function resyncPush() {
  try {
    if (!supported() || Notification.permission !== 'granted') return;
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    const { key } = await get('push/key'), want = b64(key);
    if (sub && !sameKey(sub, want)) { await sub.unsubscribe(); sub = null; } // cles du serveur changees
    if (!sub) {
      if (flag()) return; // coupe volontairement sur cet appareil
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: want });
    }
    await post('push/subscribe', sub.toJSON());
  } catch { /* sans reseau ou sans session : a la prochaine ouverture */ }
}
