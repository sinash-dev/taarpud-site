/**
 * The Shadow AI page: the picture of the opening, three cases as three blocks, why it gets missed (pinned), what we do
 * differently, the three offers as three volumes, the questions.
 */
import { BoardLine } from '../components/page/BoardLine';
import { CaseBlock } from '../components/page/CaseBlock';
import { Faq } from '../components/page/Faq';
import { Lead } from '../components/page/Lead';
import { splitFirstSentence } from '../components/page/util';
import { Volume } from '../components/page/Volumes';
import { RegisterPicture } from '../components/scene/RegisterPicture';
import { ShadowStory } from '../components/scene/ShadowStory';
import { product, shell } from '../content/pages';
import { ctaHref, scanHref } from '../data/site';
import type { Lang } from '../i18n';
import { extProps, pageHref } from '../site/links';
import { Page } from '../site/Page';
import '../components/page/sprint.css';
import '../components/page/sales.css';

export function ShadowAI({ lang }: { lang: Lang }) {
  const t = product(lang);
  const s = shell(lang);
  const scan = scanHref();
  const ask = ctaHref();
  const offers = [
    { ...t.offers.free, volume: 'free' as const, href: scan },
    { ...t.offers.full, volume: 'full' as const, href: ask },
    { ...t.offers.watch, volume: 'watch' as const, href: ask },
  ];
  const [first, rest] = splitFirstSentence(t.opening.h1);
  return (
    <Page
      lang={lang}
      page="/shadow-ai"
      closing={{
        heading: t.closing.heading,
        text: t.closing.text,
        button: { label: t.closing.button, href: scan },
        second: { label: t.closing.second, href: ask },
      }}
    >
      <Lead
        eyebrow={s.names['/shadow-ai']}
        muted={rest ? first : undefined}
        white={rest || first}
        lead={t.opening.lead}
        cta={(
          <>
            <div className="bp-open-cta">
              <a className="bp-btn bp-btn-solid" href={scan} {...extProps(scan)}>{t.opening.button}<span aria-hidden="true">→</span></a>
              <a className="bp-btn bp-btn-line" href="#pricing">{t.opening.second}</a>
            </div>
            <p className="bp-open-status"><a className="bp-link" href={pageHref('/guide', lang)}>{s.guide}</a></p>
          </>
        )}
        picture={<RegisterPicture lang={lang} />}
      />

      <section className="bp-cases" id="example" data-tone="white" aria-labelledby="bp-example">
        <div className="bp-wrap">
          <div className="bp-split">
            <h2 id="bp-example" className="bp-h2">{t.cases.heading}</h2>
            <p className="bp-intro">{t.cases.lead}</p>
          </div>
          <p className="bp-invented">{t.cases.sample}</p>
          <ul className="cases">
            {t.cases.items.map((c) => (
              <li key={c.application} data-state={c.state}>
                <CaseBlock state={c.state} />
                <div>
                  <h3>{c.title}</h3>
                  <p className="case-line"><span>{c.application}</span> <span>{c.origin}</span> <strong>{c.status}</strong></p>
                  <p>{c.text}</p>
                  <p className="ask-label">{t.cases.questionLabel}</p>
                  <p className="case-question">{c.question}</p>
                  <details>
                    <summary>{t.cases.reasonLabel}</summary>
                    <p>{c.reason}</p>
                  </details>
                </div>
              </li>
            ))}
          </ul>
          <p className="bp-closing-line">{t.cases.closingLine}</p>
        </div>
      </section>

      <section className="bp-us" data-tone="blue" aria-label={t.cases.boardLabel}>
        <div className="bp-wrap">
          <BoardLine lang={lang} label={t.cases.boardLabel} line={t.cases.boardLine} />
        </div>
      </section>

      <ShadowStory lang={lang} />

      <section className="bp-why" data-tone="white" aria-labelledby="differently-h">
        <div className="bp-wrap">
          <div className="bp-split">
            <h2 id="differently-h" className="bp-h2">{t.differently.heading}</h2>
            <p className="bp-intro">{t.differently.lead}</p>
          </div>
          <dl className="why-list">
            {t.differently.points.map((p) => <div key={p.title}><dt>{p.title}</dt><dd>{p.body}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="bp-pricing" id="pricing" data-tone="blue" aria-labelledby="bp-pricing">
        <div className="bp-wrap">
          <div className="bp-split">
            <h2 id="bp-pricing" className="bp-h2">{t.offers.heading}</h2>
            <p className="bp-intro">{t.offers.text}</p>
          </div>
          <ul className="volumes">
            {offers.map((o) => (
              <li key={o.name} data-offer={o.volume}>
                <Volume of={o.volume} />
                <h3>{o.name}</h3>
                <p className="volume-price">{o.price}{o.label && <span> · {o.label}</span>}</p>
                <p>{o.text}</p>
                {o.points.length > 0 && <ul>{o.points.map((p) => <li key={p}>{p}</li>)}</ul>}
                {o.limit && <p className="volume-limit">{o.limit}</p>}
                {o.button && (
                  <p className="volume-action">
                    <a className={o.volume === 'full' ? 'bp-btn bp-btn-solid' : o.volume === 'free' ? 'bp-btn bp-btn-line' : 'bp-link'} href={o.href} {...extProps(o.href)}>{o.button}</a>
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Faq heading={t.faq.heading} items={t.faq.items} />
    </Page>
  );
}
