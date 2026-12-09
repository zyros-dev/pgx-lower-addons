import React from 'react';
import { NavLink } from 'react-router-dom';

const BLOG = 'https://zyros.dev/projects/pgx-lower-compiled-postgresql/';

const Nav: React.FC = () => (
  <nav className="px-nav" aria-label="pgx-lower">
    <a className="brand" href="/">
      <span className="mark" role="img" aria-label="zyros" />
      <span className="wm">zyros<small>pgx-lower</small></span>
    </a>
    <NavLink to="/" end>About</NavLink>
    <NavLink to="/query">Query</NavLink>
    <a href={BLOG}>Blog post</a>
  </nav>
);

export default Nav;
