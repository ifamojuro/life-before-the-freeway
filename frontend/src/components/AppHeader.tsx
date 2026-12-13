import { Link, NavLink } from "react-router-dom";

export function AppHeader() {
  return (
    <header className="app-header">
      <Link to="/" className="app-brand">
        <span className="app-mark" />
        <span className="app-wordmark">
          Life Before the Freeway<small>West Oakland Oral History</small>
        </span>
      </Link>
      <nav className="app-nav">
        <NavLink to="/" end>Explore</NavLink>
        <NavLink to="/project">The Project</NavLink>
        <NavLink to="/about-980">About I-980</NavLink>
      </nav>
    </header>
  );
}
