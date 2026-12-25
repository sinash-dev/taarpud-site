/**
 * The scan's product page: what the register misses (the picture), why, what a result looks like, the three offers and
 * what the full register contains.
 */
import { Faq } from '../components/page/Faq';
import { Lead } from '../components/page/Lead';
import { Table } from '../components/page/Table';
import { splitFirstSentence } from '../components/page/util';
import { RegisterPicture } from '../components/scene/RegisterPicture';
import { ShadowStory } from '../components/scene/ShadowStory';
import { home, product, shell } from '../content/pages';
import { ctaHref, scanHref } from '../data/site';
import type { Lang } from '../i18n';
import { BestEffort, FindingRows } from '../site/FindingRows';
import { extProps, pageHref } from '../site/links';
import { Page } from '../site/Page';
import '../components/page/sprint.css';

export function ShadowAI({ lang }: { lang: Lang }) {
  const t = product(lang);
  const s = shell(lang);
  const sample = home(lang).sample;
  const scan = scanHref();
  const ask = ctaHref();
  const offers = [
    { ...t.offers.free, href: scan, main: true },
    { ...t.offers.full, href: ask, main: false },
    { ...t.offers.watch, href: undefined, main: false },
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
        lead={t.opening.text}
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
        finding={(
          <>
            <p className="bp-finding-label">{sample.label}</p>
            <FindingRows rows={t.result.rows.filter((r) => r.state === 'flag')} />
            <BestEffort />
          </>
        )}
      />

      <ShadowStory lang={lang} />

      <section className="bp-figure" id="example" data-tone="white" aria-labelledby="bp-example">
        <div className="bp-wrap">
          <div className="bp-split">
            <h2 id="bp-example" className="bp-h2">{t.result.heading}</h2>
            <p className="bp-intro">{t.result.text}</p>
          </div>
          <FindingRows rows={t.result.rows} columns={t.result.columns} />
          <BestEffort />
          <dl className="bp-explain">
            {sample.explain.map(([word, text]) => (
              <div key={word}>
                <dt>{word}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bp-pricing" id="pricing" data-tone="blue" aria-labelledby="bp-pricing">
        <div className="bp-wrap">
          <div className="bp-split">
            <h2 id="bp-pricing" className="bp-h2">{t.offers.heading}</h2>
            <p className="bp-intro">{t.offers.text}</p>
          </div>
          <ul className="bp-offers">
            {offers.map((o) => (
              <li key={o.name} data-main={o.main || undefined} data-planned={o.button ? undefined : true}>
                <h3 className="bp-price-label">{o.name}</h3>
                {o.label && <p className="bp-offer-label">{o.label}</p>}
                <p className="bp-offer-price">{o.price}</p>
                <p>{o.text}</p>
                {o.points.length > 0 && <ul className="bp-scope-list">{o.points.map((p) => <li key={p}>{p}</li>)}</ul>}
                {o.limit && <p className="bp-offer-limit">{o.limit}</p>}
                {o.excluded && (
                  <p className="bp-offer-limit">
                    <strong>{o.excludedLabel}:</strong> {o.excluded}
                  </p>
                )}
                {o.button && o.href && (
                  <p className="bp-offer-action">
                    <a className={o.main ? 'bp-btn bp-btn-blue' : 'bp-btn bp-btn-line'} href={o.href} {...extProps(o.href)}>{o.button}</a>
                  </p>
                )}
              </li>
            ))}
          </ul>
          <p className="bp-disclaimer bp-offers-note">{s.notAdvice}</p>
        </div>
      </section>

      <span id="bp-process" />
      <Table id="process" headingId="bp-deliv" heading={t.register.heading} items={t.register.items} />

      <Faq heading={t.faq.heading} items={t.faq.items} />
    </Page>
  );
}
