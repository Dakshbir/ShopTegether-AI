import React, { Component } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import TrendingDownIcon from '@material-ui/icons/TrendingDown';
import CheckCircleIcon from '@material-ui/icons/CheckCircle';
import TrendingUpIcon from '@material-ui/icons/TrendingUp';
import AccessTimeIcon from '@material-ui/icons/AccessTime';

// ── Pure-SVG mini sparkline ────────────────────────────────────────────────
function Sparkline({ prices, width = 120, height = 36, color = '#388e3c' }) {
  if (!prices || prices.length < 2) return null;
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const pad = 3;
  const W = width - pad * 2;
  const H = height - pad * 2;

  const points = prices.map((p, i) => [
    pad + (i / (prices.length - 1)) * W,
    pad + H - ((p - min) / range) * H,
  ]);

  const polyline = points.map(([x, y]) => `${x},${y}`).join(' ');

  // Fill polygon (close path to baseline)
  const fillPoints = [
    `${points[0][0]},${height}`,
    ...points.map(([x, y]) => `${x},${y}`),
    `${points[points.length - 1][0]},${height}`,
  ].join(' ');

  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <polygon points={fillPoints} fill="url(#sg)" />
      <polyline
        points={polyline}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* Current price dot */}
      <circle
        cx={points[points.length - 1][0]}
        cy={points[points.length - 1][1]}
        r="3.5"
        fill={color}
      />
    </svg>
  );
}

// ── Mock 30-day price history seeded from current price ───────────────────
function generateHistory(currentPrice, originalPrice) {
  const history = [];
  let p = originalPrice * 0.95;
  for (let i = 0; i < 30; i++) {
    p = p + (Math.random() - 0.52) * originalPrice * 0.04;
    p = Math.max(currentPrice * 0.95, Math.min(originalPrice * 1.02, p));
    history.push(Math.round(p));
  }
  // Last point is today's actual price
  history[history.length - 1] = currentPrice;
  return history;
}

// ── Main component ─────────────────────────────────────────────────────────
class PriceAlert extends Component {
  static contextType = LanguageContext;

  render() {
    const { product } = this.props;
    const { language } = this.context;
    const discount = Math.round((1 - product.price / product.originalPrice) * 100);

    if (discount < 5) return null;

    const history = generateHistory(product.price, product.originalPrice);
    const avg30   = Math.round(history.reduce((a, b) => a + b, 0) / history.length);
    const isBelowAvg = product.price < avg30;

    const priceData = {
      amazon:   product.price,
      flipkart: product.price + Math.round(product.price * 0.08),
      myntra:   product.price + Math.round(product.price * 0.05),
    };

    const en = language === 'en';

    return (
      <div style={{ marginBottom: '16px' }}>

        {/* Price Drop Alert */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'rgba(56,142,60,0.08)',
          border: '1px solid rgba(56,142,60,0.2)',
          borderRadius: '8px', padding: '8px 12px', marginBottom: '8px'
        }}>
          <TrendingDownIcon style={{ color: '#388e3c', fontSize: '20px' }} />
          <span style={{ color: '#388e3c', fontSize: '13px', fontWeight: '600' }}>
            {en
              ? `${discount}% lower than last month — limited time!`
              : `पिछले महीने से ${discount}% कम — सीमित समय!`}
          </span>
        </div>

        {/* Best Price Badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'rgba(255,153,0,0.08)',
          border: '1px solid rgba(255,153,0,0.2)',
          borderRadius: '8px', padding: '8px 12px', marginBottom: '8px'
        }}>
          <CheckCircleIcon style={{ color: '#FF9900', fontSize: '20px' }} />
          <span style={{ color: '#FF9900', fontSize: '13px', fontWeight: '600' }}>
            {en ? 'Best price across platforms' : 'सभी प्लेटफॉर्म पर सबसे कम कीमत'}
          </span>
        </div>

        {/* AI Buy Recommendation */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: isBelowAvg ? 'rgba(56,142,60,0.07)' : 'rgba(255,87,34,0.07)',
          border: `1px solid ${isBelowAvg ? 'rgba(56,142,60,0.25)' : 'rgba(255,87,34,0.25)'}`,
          borderRadius: '8px', padding: '8px 12px', marginBottom: '12px'
        }}>
          {isBelowAvg
            ? <CheckCircleIcon style={{ color: '#388e3c', fontSize: '18px', flexShrink: 0 }} />
            : <AccessTimeIcon  style={{ color: '#e64a19', fontSize: '18px', flexShrink: 0 }} />
          }
          <div>
            <div style={{
              fontSize: '12px', fontWeight: '800',
              color: isBelowAvg ? '#2e7d32' : '#bf360c',
              marginBottom: '1px'
            }}>
              {en ? '🤖 AI Price Insight' : '🤖 AI मूल्य अनुमान'}
            </div>
            <div style={{ fontSize: '12px', color: isBelowAvg ? '#388e3c' : '#e64a19' }}>
              {isBelowAvg
                ? (en ? `₹${(avg30 - product.price).toLocaleString()} below 30-day avg — buy now!`
                       : `30-दिन औसत से ₹${(avg30 - product.price).toLocaleString()} कम — अभी खरीदें!`)
                : (en ? `Price may drop further — avg was ₹${avg30.toLocaleString()}`
                       : `कीमत और गिर सकती है — औसत था ₹${avg30.toLocaleString()}`)
              }
            </div>
          </div>
          {isBelowAvg
            ? <TrendingDownIcon style={{ color: '#388e3c', fontSize: '18px', marginLeft: 'auto', flexShrink: 0 }} />
            : <TrendingUpIcon   style={{ color: '#e64a19', fontSize: '18px', marginLeft: 'auto', flexShrink: 0 }} />
          }
        </div>

        {/* 30-day Price History Sparkline */}
        <div style={{
          background: '#fafafa', borderRadius: '8px',
          padding: '10px 12px', marginBottom: '8px'
        }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: '8px'
          }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#232f3e' }}>
              {en ? '30-Day Price History' : '30-दिन की कीमत'}
            </span>
            <span style={{ fontSize: '11px', color: '#888' }}>
              {en ? `Avg ₹${avg30.toLocaleString()}` : `औसत ₹${avg30.toLocaleString()}`}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
            <Sparkline
              prices={history}
              width={180}
              height={40}
              color={isBelowAvg ? '#388e3c' : '#e64a19'}
            />
            <div style={{ fontSize: '11px', color: '#666', lineHeight: '1.4' }}>
              <div>{en ? 'High' : 'अधिक'}: <b>₹{Math.max(...history).toLocaleString()}</b></div>
              <div>{en ? 'Low' : 'कम'}: <b style={{ color: '#388e3c' }}>₹{Math.min(...history).toLocaleString()}</b></div>
              <div style={{ color: '#FF9900', fontWeight: '600' }}>
                {en ? 'Now' : 'अभी'}: ₹{product.price.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Platform Comparison */}
        <div style={{ background: '#fafafa', borderRadius: '8px', padding: '10px 12px', fontSize: '12px' }}>
          <div style={{ fontWeight: '700', color: '#232f3e', marginBottom: '8px', fontSize: '13px' }}>
            {en ? 'Compare Prices:' : 'कीमत की तुलना:'}
          </div>
          <div style={{ display: 'flex', gap: '0', flexDirection: 'column' }}>
            {[
              { label: 'ShopTogether', price: priceData.amazon,   best: true },
              { label: 'Myntra',       price: priceData.myntra,   best: false },
              { label: 'Flipkart',     price: priceData.flipkart, best: false },
            ].map(({ label, price, best }) => (
              <div key={label} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '4px 0',
                borderBottom: '1px solid #eee',
              }}>
                <span style={{ color: best ? '#232f3e' : '#888', fontWeight: best ? '600' : '400' }}>
                  {label}
                </span>
                <span style={{ fontWeight: '700', color: best ? '#388e3c' : '#555' }}>
                  ₹{price.toLocaleString()}
                  {best && (
                    <span style={{
                      marginLeft: '6px', fontSize: '10px', background: '#e8f5e9',
                      color: '#2e7d32', padding: '1px 5px', borderRadius: '8px', fontWeight: '700'
                    }}>
                      {en ? 'BEST' : 'सबसे कम'}
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    );
  }
}

export default PriceAlert;
