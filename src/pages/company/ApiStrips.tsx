import { UPDATES } from '../../data/companies/api';

/**
 * The six update stages as a chevron strip, in the same order as the cards under it. It is a picture of the order only:
 * it repeats the six titles from the same data, is hidden from screen readers (the numbered cards carry the words), and
 * shows from 860 px up. Below that the cards run down in order, and print shows the cards only.
 */
export function UpdateStages({ stages = UPDATES.flow }: { stages?: readonly { id: string; title: string }[] }) {
  return (
    <div className="fp-api-chev" aria-hidden="true">
      {stages.map((s, n) => (
        <span key={s.id} className="fp-api-chev-st"><span className="fp-api-chev-n">{n + 1}</span><b>{s.title}</b></span>
      ))}
    </div>
  );
}

/** A request-to-response arrow above one example call. The words are the two labels the code blocks already carry, and the method of the call. */
export function CallStrip({ request, response, method }: { request: string; response: string; method: string }) {
  return (
    <div className="fp-api-callstrip" aria-hidden="true">
      <span className="fp-api-callstrip-end"><b>{request}</b><code>{method}</code></span>
      <span className="fp-api-callstrip-arrow" />
      <span className="fp-api-callstrip-end"><b>{response}</b></span>
    </div>
  );
}
