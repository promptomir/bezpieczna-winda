import { Panel } from '../components/Panel.tsx';
import { pobierzSpotkania } from '../lib/baza.ts';
import { terazWPolsce } from '../lib/walidacja.ts';

export const dynamic = 'force-dynamic';

export default async function Strona() {
  const { stan, czasy } = await pobierzSpotkania();
  return <Panel stan={stan} zapisane={czasy} biezacyMiesiac={terazWPolsce().slice(0, 7)} />;
}
