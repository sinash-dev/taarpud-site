import { LogoHub } from '../components/LogoHub';
import './home.css';

/** Home is the 3D hub only; the sales content lives on /de-scoping-sprint. */
export function Home() {
  return (
    <main id="main" className="home">
      <LogoHub />
    </main>
  );
}
