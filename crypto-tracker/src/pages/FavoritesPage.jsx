import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useFav } from '../context/FavContext';

const API_KEY = 'CG-mDVVqLm5xBDjvcVq523LnAmB';

const fmtPrice = (n) => {
  if (!n) return '—';
  if (n < 0.01) return `$${n.toFixed(6)}`;
  if (n < 1) return `$${n.toFixed(4)}`;
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
const fmtLarge = (n) => {
  if (!n) return '—';
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toLocaleString()}`;
};

export default function FavoritesPage() {
  const { favorites, toggleFav, isFav } = useFav();
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!favorites.length) { setCoins([]); return; }
    setLoading(true);
    fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${favorites.join(',')}&order=market_cap_desc&price_change_percentage=24h`,
      { headers: { 'x-cg-demo-api-key': API_KEY } }
    )
      .then(r => r.json())
      .then(data => { setCoins(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [favorites]);

  return (
    <main className="page">
      <div className="page-header">
        <h1>Favorites</h1>
        {favorites.length > 0 && (
          <span className="count-badge">{favorites.length} coins</span>
        )}
      </div>

      {!favorites.length ? (
        <div className="empty-state">
          <div className="empty-icon">⭐</div>
          <h3>No favorites yet</h3>
          <p>Star coins from the home page to track them here.</p>
          <Link to="/" className="go-home-btn">
            <i className="fa fa-arrow-left" /> Browse Markets
          </Link>
        </div>
      ) : loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : (
        <div className="table-wrap">
          <table className="coins-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Coin</th>
                <th>Price</th>
                <th>24h %</th>
                <th>Volume</th>
                <th>Market Cap</th>
                <th style={{ textAlign: 'center' }}>★</th>
              </tr>
            </thead>
            <tbody>
              {coins.map((coin, idx) => {
                const change = coin.price_change_percentage_24h;
                const up = change >= 0;
                return (
                  <tr key={coin.id} onClick={() => navigate(`/coin/${coin.id}`)}>
                    <td><span className="rank-badge">{idx + 1}</span></td>
                    <td>
                      <div className="coin-cell">
                        <img className="coin-img" src={coin.image} alt={coin.name} />
                        <div>
                          <div className="coin-name">{coin.name}</div>
                          <div className="coin-sym">{coin.symbol}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="price-val">{fmtPrice(coin.current_price)}</span></td>
                    <td>
                      <span className={`change-val ${up ? 'up' : 'down'}`}>
                        {up ? '+' : ''}{change?.toFixed(2)}%
                      </span>
                    </td>
                    <td>{fmtLarge(coin.total_volume)}</td>
                    <td>{fmtLarge(coin.market_cap)}</td>
                    <td style={{ textAlign: 'center' }} onClick={e => { e.stopPropagation(); toggleFav(coin.id); }}>
                      <button className={`fav-btn ${isFav(coin.id) ? 'active' : ''}`}>
                        <i className={`fa${isFav(coin.id) ? '-solid' : '-regular'} fa-star`} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
