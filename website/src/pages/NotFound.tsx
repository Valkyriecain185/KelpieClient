import { Link } from 'react-router';

export function NotFound() {
  return (
    <div className="wrap page-top">
      <h1>Nothing under the water here</h1>
      <p className="lead">This page doesn't exist, or it has moved.</p>
      <Link className="button" to="/">
        Back to the home page
      </Link>
    </div>
  );
}
