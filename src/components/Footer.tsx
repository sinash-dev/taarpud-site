import { url } from '../lib/util';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <span>© {new Date().getFullYear()} Tarpud</span>{' '}
        <a href={url('/legal')}>Impressum &amp; Privacy</a>
      </div>
    </footer>
  );
}
