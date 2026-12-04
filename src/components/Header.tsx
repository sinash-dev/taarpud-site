import { url } from '../lib/util';

export function Header() {
  return (
    <header className="site-header">
      <div className="wrap">
        <a className="brand" href={url('/')}>Tarpud</a>
      </div>
    </header>
  );
}
