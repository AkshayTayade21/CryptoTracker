import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFav } from '../context/FavContext';

const API_KEY = 'CG-mDVVqLm5xBDjvcVq523LnAmB';
const PER_PAGE = 25;

const fmt = (n) => n?.toLocaleString('en-US', { maximumFractionDigits: 2 }) ?? '—';
const fmtPrice = (n) => {
  if (!n) return '—';
  if (n < 0.01) return `$${n.toFixed(6)}`;
  if (n < 1) return `$${n.toFixed(4)}`;
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
const fmtLarge = (n) => {
  if (!n) return '—';
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  return `$${fmt(n)}`;
};

export default function HomePage() {
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [globalStats, setGlobalStats] = useState(null);
  const { toggleFav, isFav } = useFav();
  const navigate = useNavigate();

  const fetchCoins = useCallback(async (p) => {
    setLoading(true);
    try {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${PER_PAGE}&page=${p}&price_change_percentage=24h`,
        { headers: { 'x-cg-demo-api-key': API_KEY } }
      );
      const data = await res.json();
      console.log(data);
      setCoins(data);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCoins(page);
  }, [page]);

  useEffect(() => {
    fetch('https://api.coingecko.com/api/v3/global', {
      headers: { 'x-cg-demo-api-key': API_KEY }
    }).then(r => r.json()).then(d => setGlobalStats(d.data)).catch(() => {});
  }, []);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const displayCoins = sortField
    ? [...coins].sort((a, b) => {
        const av = a[sortField] ?? 0, bv = b[sortField] ?? 0;
        return sortDir === 'asc' ? av - bv : bv - av;
      })
    : coins;

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <i className="fa fa-sort sort-icon" style={{ opacity: 0.3 }} />;
    return <i className={`fa fa-sort-${sortDir === 'asc' ? 'up' : 'down'} sort-icon`} />;
  };

  return (
    <main className="page">
      {/* Hero */}
      <div className="hero">
        <div>
          <h1 className="hero-title">Crypto <span>Markets</span></h1>
          <p className="hero-sub">Live prices, volumes & market data</p>
        </div>
        {globalStats && (
          <div className="hero-stats">
            <div className="stat-pill">
              <div className="val">{globalStats.active_cryptocurrencies?.toLocaleString()}</div>
              <div className="lbl">Coins</div>
            </div>
            <div className="stat-pill">
              <div className="val">{fmtLarge(globalStats.total_market_cap?.usd)}</div>
              <div className="lbl">Market Cap</div>
            </div>
            <div className="stat-pill">
              <div className="val">{fmtLarge(globalStats.total_volume?.usd)}</div>
              <div className="lbl">24h Volume</div>
            </div>
            <div className="stat-pill">
              <div className="val">{globalStats.market_cap_percentage?.btc?.toFixed(1)}%</div>
              <div className="lbl">BTC Dom.</div>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table className="coins-table">
          <thead>
            <tr>
              <th style={{ width: 50 }}>#</th>
              <th>Coin</th>
              <th className={`sortable ${sortField === 'current_price' ? 'sorted' : ''}`}
                onClick={() => handleSort('current_price')}>
                Price <SortIcon field="current_price" />
              </th>
              <th className={`sortable ${sortField === 'price_change_percentage_24h' ? 'sorted' : ''}`}
                onClick={() => handleSort('price_change_percentage_24h')}>
                24h % <SortIcon field="price_change_percentage_24h" />
              </th>
              <th className={`sortable ${sortField === 'total_volume' ? 'sorted' : ''}`}
                onClick={() => handleSort('total_volume')}>
                Volume <SortIcon field="total_volume" />
              </th>
              <th className={`sortable ${sortField === 'market_cap' ? 'sorted' : ''}`}
                onClick={() => handleSort('market_cap')}>
                Market Cap <SortIcon field="market_cap" />
              </th>
              <th style={{ textAlign: 'center' }}>★</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: PER_PAGE }).map((_, i) => (
                <tr key={i}><td colSpan={7} style={{ padding: 0 }}><div className="shimmer-row" /></td></tr>
              ))
            ) : (
              displayCoins.map((coin, idx) => {
                const change = coin.price_change_percentage_24h;
                const up = change >= 0;
                return (
                  <tr key={coin.id} onClick={() => navigate(`/coin/${coin.id}`)}>
                    <td>
                      <span className="rank-badge">{(page - 1) * PER_PAGE + idx + 1}</span>
                    </td>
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
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
          <i className="fa fa-chevron-left" /> Prev
        </button>
        <span className="page-num">Page <span>{page}</span></span>
        <button className="page-btn" disabled={coins.length < PER_PAGE} onClick={() => setPage(p => p + 1)}>
          Next <i className="fa fa-chevron-right" />
        </button>
      </div>
    </main>
  );
}
