import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Filler, Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useFav } from '../context/FavContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend);

const API_KEY = 'CG-mDVVqLm5xBDjvcVq523LnAmB';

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
  return `$${n.toLocaleString()}`;
};

const PERIODS = [
  { label: '24H', days: 1 },
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
];

export default function CoinPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toggleFav, isFav } = useFav();
  const [coin, setCoin] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [period, setPeriod] = useState(1);
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`https://api.coingecko.com/api/v3/coins/${id}?localization=false&tickers=false&community_data=false&developer_data=false`, {
      headers: { 'x-cg-demo-api-key': API_KEY }
    })
      .then(r => r.json())
      .then(data => { setCoin(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    setChartLoading(true);
    fetch(`https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=usd&days=${period}`, {
      headers: { 'x-cg-demo-api-key': API_KEY }
    })
      .then(r => r.json())
      .then(data => {
        const prices = data.prices || [];
        const labels = prices.map(p => {
          const d = new Date(p[0]);
          return period === 1
            ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
        });
        const values = prices.map(p => p[1]);
        const isUp = values.length > 1 && values[values.length - 1] >= values[0];
        const color = isUp ? '#00f5a0' : '#ff4d6d';

        setChartData({
          labels,
          datasets: [{
            label: 'Price (USD)',
            data: values,
            borderColor: color,
            borderWidth: 2,
            pointRadius: 0,
            fill: true,
            backgroundColor: isUp
              ? 'rgba(0,245,160,0.07)'
              : 'rgba(255,77,109,0.07)',
            tension: 0.4,
          }]
        });
        setChartLoading(false);
      })
      .catch(() => setChartLoading(false));
  }, [id, period]);

  if (loading) return (
    <div className="spinner-wrap"><div className="spinner" /></div>
  );

  if (!coin) return (
    <div className="page" style={{ textAlign: 'center', paddingTop: 80 }}>
      <p style={{ color: 'var(--t2)' }}>Coin not found.</p>
    </div>
  );

  const price = coin.market_data?.current_price?.usd;
  const change24h = coin.market_data?.price_change_percentage_24h;
  const change7d = coin.market_data?.price_change_percentage_7d;
  const up24 = change24h >= 0;
  const fav = isFav(id);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(13,16,32,0.95)',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleColor: '#7b87a8',
        bodyColor: '#eef0ff',
        callbacks: {
          label: ctx => `$${ctx.parsed.y.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`
        }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#3d4a6b', maxTicksLimit: 8, font: { family: 'Space Mono', size: 11 } },
        border: { display: false }
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: {
          color: '#3d4a6b',
          font: { family: 'Space Mono', size: 11 },
          callback: v => `$${v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v.toFixed(2)}`
        },
        border: { display: false }
      }
    }
  };

  const stripHtml = (html) => {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.textContent || '';
  };

  return (
    <main className="page">
      <button className="back-btn" onClick={() => navigate(-1)}>
        <i className="fa fa-arrow-left" /> Back
      </button>

      {/* Header */}
      <div className="coin-detail-header">
        <img className="coin-detail-img" src={coin.image?.large} alt={coin.name} />
        <div>
          <h1 className="coin-detail-title">{coin.name}</h1>
          <span className="coin-detail-sym">{coin.symbol?.toUpperCase()}</span>
        </div>
        <span className="rank-tag">Rank #{coin.market_cap_rank}</span>
        <button className={`fav-toggle-btn ${fav ? 'is-fav' : ''}`} onClick={() => toggleFav(id)}>
          <i className={`fa${fav ? '-solid' : '-regular'} fa-star`} />
          {fav ? 'Favorited' : 'Add to Favorites'}
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="sc-label">Current Price</div>
          <div className="sc-val">{fmtPrice(price)}</div>
          <div className="sc-sub" style={{ color: up24 ? 'var(--green)' : 'var(--red)' }}>
            {up24 ? '▲' : '▼'} {Math.abs(change24h)?.toFixed(2)}% (24h)
          </div>
        </div>
        <div className="stat-card">
          <div className="sc-label">Market Cap</div>
          <div className="sc-val" style={{ fontSize: 18 }}>{fmtLarge(coin.market_data?.market_cap?.usd)}</div>
        </div>
        <div className="stat-card">
          <div className="sc-label">24h Volume</div>
          <div className="sc-val" style={{ fontSize: 18 }}>{fmtLarge(coin.market_data?.total_volume?.usd)}</div>
        </div>
        <div className="stat-card">
          <div className="sc-label">7D Change</div>
          <div className="sc-val" style={{ fontSize: 20, color: change7d >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {change7d >= 0 ? '+' : ''}{change7d?.toFixed(2)}%
          </div>
        </div>
        <div className="stat-card">
          <div className="sc-label">All Time High</div>
          <div className="sc-val" style={{ fontSize: 18 }}>{fmtPrice(coin.market_data?.ath?.usd)}</div>
          <div className="sc-sub">
            {new Date(coin.market_data?.ath_date?.usd).toLocaleDateString()}
          </div>
        </div>
        <div className="stat-card">
          <div className="sc-label">Circulating Supply</div>
          <div className="sc-val" style={{ fontSize: 18 }}>
            {coin.market_data?.circulating_supply?.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </div>
          <div className="sc-sub">{coin.symbol?.toUpperCase()}</div>
        </div>
      </div>

      {/* Chart */}
      <div className="chart-card">
        <div className="chart-header">
          <span className="chart-title">Price Chart</span>
          <div className="filter-btns">
            {PERIODS.map(({ label, days }) => (
              <button
                key={days}
                className={`filter-btn ${period === days ? 'active' : ''}`}
                onClick={() => setPeriod(days)}
              >{label}</button>
            ))}
          </div>
        </div>
        <div style={{ height: 320, position: 'relative' }}>
          {chartLoading
            ? <div className="spinner-wrap" style={{ height: '100%' }}><div className="spinner" /></div>
            : chartData && <Line data={chartData} options={chartOptions} />
          }
        </div>
      </div>

      {/* Description */}
      {coin.description?.en && (
        <div className="desc-card">
          <h3>About {coin.name}</h3>
          <p>{stripHtml(coin.description.en).split('.').slice(0, 4).join('. ')}.</p>
        </div>
      )}
    </main>
  );
}
