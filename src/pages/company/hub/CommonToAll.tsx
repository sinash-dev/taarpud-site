import { faqAnchor } from '../../../components/companies';
import { COMMON_FAQ_IDS, FAQ } from '../../../data/companies/hub';

/** Links to the existing answers that hold for every offer. Nothing is copied: the answers stay in the questions below. */
export function CommonToAll() {
  const items = COMMON_FAQ_IDS.map((id) => FAQ.find((f) => f.id === id)).filter((f): f is (typeof FAQ)[number] => !!f);
  return (
    <ul className="fp-hub-common">
      {items.map((f) => (
        <li key={f.id}><a href={`#${faqAnchor(f.id)}`}>{f.q}</a></li>
      ))}
    </ul>
  );
}
