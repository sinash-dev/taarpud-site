import { SimplePage } from '../components/page/SimplePage';
import { url } from '../lib/util';
import './legal.css';

export function NotFound() {
  return (
    <SimplePage>
      <div className="notfound">
        <h1>
          <span className="notfound-white">This page is not in scope.</span>{' '}
          <span className="notfound-muted">Nothing to see here.</span>
        </h1>
        <p><a className="bp-btn bp-btn-blue" href={url('/')}>Back to home</a></p>
      </div>
    </SimplePage>
  );
}
