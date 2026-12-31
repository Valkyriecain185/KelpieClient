import { Link } from 'react-router';
import { REPO } from './Header';
import { Mark } from './Mark';
import { Waves } from './Waves';

export function Footer() {
  return (
    <footer>
      <Waves />
      <div className="wrap">
        <div className="footer-brand">
          <Mark />
          <p>Free and open source, based on OneClient by Polyfrost.</p>
        </div>
        <nav aria-label="Footer">
          <Link to="/features">Features</Link>
          <Link to="/questions">Questions</Link>
          <Link to="/download">Download</Link>
          <a href={REPO}>Source code</a>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
          <a href="mailto:lewismcstay6@gmail.com">Contact</a>
        </nav>
        <p className="disclaimer">
          NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.
        </p>
      </div>
    </footer>
  );
}
