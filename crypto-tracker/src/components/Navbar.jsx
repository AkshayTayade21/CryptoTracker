import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const API_KEY = 'CG-mDVVqLm5xBDjvcVq523LnAmB';

export default function Navbar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (!query.trim()) { setResults([]); setOpen(false); return; }
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/search?query=${query}`,
          { headers: { 'x-cg-demo-api-key': API_KEY } }
        );
        const data = await res.json();
        setResults((data.coins || []).slice(0, 8));
        setOpen(true);
      } catch {}
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  const go = (id) => {
    setQuery(''); setResults([]); setOpen(false);
    navigate(`/coin/${id}`);
  };

  return (
    <nav className="navbar">
      <NavLink to="/" className="nav-logo">
        <div className="logo-icon">₿</div>
        Crypto<span>Tracker</span>
      </NavLink>

      <div className="nav-links">
        <NavLink to="/" end className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
          <i className="fa fa-chart-line" style={{ marginRight: 6 }} />Home
        </NavLink>
        <NavLink to="/favorites" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
          <i className="fa fa-star" style={{ marginRight: 6 }} />Favorites
        </NavLink>
      </div>

      <div className="nav-search" ref={ref}>
        <i className="fa fa-magnifying-glass search-icon" />
        <input
          placeholder="Search coins..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
        />
        {open && results.length > 0 && (
          <div className="search-dropdown">
            {results.map(coin => (
              <div key={coin.id} className="search-item" onClick={() => go(coin.id)}>
                <img src={coin.thumb} alt={coin.name} onError={e => e.target.style.display='none'} />
                <span>{coin.name}</span>
                <span className="coin-sym">{coin.symbol}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
