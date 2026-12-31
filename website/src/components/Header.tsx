import { Link, NavLink } from 'react-router';
import { Mark } from './Mark';

export const REPO = 'https://github.com/Valkyriecain185/KelpieClient';

export function Header() {
  return (
    <header className="site-header">
      <div className="wrap">
        <Link className="brand" to="/" aria-label="Kelpie Client home">
          <Mark />
          <span>
            <b>Kelpie</b> Client
          </span>
        </Link>
        <nav aria-label="Main">
          <NavLink to="/features">Features</NavLink>
          <NavLink to="/questions">Questions</NavLink>
          <NavLink to="/download">Download</NavLink>
        </nav>
      </div>
    </header>
  );
}
