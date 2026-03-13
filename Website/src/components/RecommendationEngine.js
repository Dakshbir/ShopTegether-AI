import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import products from '../data/products';
import StarIcon from '@material-ui/icons/Star';
import CameraAltIcon from '@material-ui/icons/CameraAlt';

const VIEWS_KEY    = 'shopTogether_views';
const ORDERS_KEY   = 'shopTogether_orders';
const SEARCHES_KEY = 'shopTogether_searches';

// ─── Tracking helpers (call from other components) ──────────────────────────
export const trackProductView = (productId) => {
  try {
    const views = JSON.parse(localStorage.getItem(VIEWS_KEY) || '{}');
    views[productId] = (views[productId] || 0) + 1;
    localStorage.setItem(VIEWS_KEY, JSON.stringify(views));
  } catch(e) {}
};

export const trackOrder = (productIds) => {
  try {
    const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
    orders.unshift({ ids: productIds, ts: Date.now() });
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders.slice(0, 50)));
  } catch(e) {}
};

export const trackSearch = (query) => {
  if (!query || query.length < 2) return;
  try {
    const searches = JSON.parse(localStorage.getItem(SEARCHES_KEY) || '[]');
    if (!searches.includes(query.toLowerCase())) {
      searches.unshift(query.toLowerCase());
      localStorage.setItem(SEARCHES_KEY, JSON.stringify(searches.slice(0, 20)));
    }
  } catch(e) {}
};

const getViewedIds = () => {
  try {
    const v = JSON.parse(localStorage.getItem(VIEWS_KEY) || '{}');
    return Object.entries(v).sort((a,b)=>b[1]-a[1]).map(([id])=>parseInt(id));
  } catch(e) { return []; }
};

// ─── Scoring: higher = more relevant ────────────────────────────────────────
const scoreProduct = (product, currentProduct, viewedIds, recentSearches) => {
  let score = 0;
  // Same subcategory: high affinity
  if (currentProduct && product.subcategory === currentProduct.subcategory) score += 40;
  // Same category but different sub
  if (currentProduct && product.category === currentProduct.category && product.subcategory !== currentProduct.subcategory) score += 20;
  // Similar price range (±40%)
  if (currentProduct) {
    const ratio = product.price / currentProduct.price;
    if (ratio >= 0.6 && ratio <= 1.4) score += 15;
  }
  // Previously viewed
  const viewRank = viewedIds.indexOf(product.id);
  if (viewRank !== -1) score += Math.max(0, 20 - viewRank * 3);
  // Matches a recent search keyword
  recentSearches.forEach(q => {
    if (product.name.toLowerCase().includes(q) || product.category.includes(q) || (product.subcategory || '').includes(q)) score += 12;
  });
  // Quality bias: high rated + many reviews
  score += product.rating * 3;
  score += Math.min(10, Math.log10(product.reviews + 1) * 3);
  // Try-on available bonus (more engaging for demo)
  if (product.tryOnAvailable) score += 5;
  return score;
};

// ─── Main component ──────────────────────────────────────────────────────────
const RecommendationEngine = ({ currentProduct, title, maxItems = 4, showHeader = true }) => {
  const [recs, setRecs] = useState([]);
  const history = useHistory ? useHistory() : null;

  useEffect(() => {
    // Track current product view
    if (currentProduct) trackProductView(currentProduct.id);

    const viewedIds    = getViewedIds();
    const recentSearch = JSON.parse(localStorage.getItem(SEARCHES_KEY) || '[]');
    const excludeId    = currentProduct ? currentProduct.id : -1;

    const scored = products
      .filter(p => p.id !== excludeId)
      .map(p => ({ product: p, score: scoreProduct(p, currentProduct, viewedIds, recentSearch) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, maxItems)
      .map(x => x.product);

    setRecs(scored);
  }, [currentProduct, maxItems]);

  if (recs.length === 0) return null;

  const navigate = (productId) => {
    if (history) history.push(`/product/${productId}`);
    else window.location.href = `/product/${productId}`;
  };

  return (
    <div style={{ margin: '32px 0' }}>
      {showHeader && (
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'16px' }}>
          <h3 style={{ margin:0, color:'#232f3e', fontSize:'18px', fontWeight:'700' }}>
            {title || '✨ Recommended for You'}
          </h3>
          <span style={{ fontSize:'12px', color:'#888', background:'#f5f5f5', padding:'4px 10px', borderRadius:'10px' }}>
            AI-powered
          </span>
        </div>
      )}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', gap:'16px' }}>
        {recs.map(product => {
          const discount = product.originalPrice > product.price
            ? Math.round((1 - product.price/product.originalPrice)*100) : 0;
          return (
            <div
              key={product.id}
              onClick={() => navigate(product.id)}
              style={{
                background:'white', borderRadius:'10px', overflow:'hidden',
                boxShadow:'0 2px 8px rgba(0,0,0,0.07)', cursor:'pointer',
                transition:'transform 0.18s, box-shadow 0.18s',
                border:'1px solid #f0f0f0',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 6px 20px rgba(0,0,0,0.12)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='0 2px 8px rgba(0,0,0,0.07)'; }}
            >
              <div style={{ position:'relative', overflow:'hidden', height:'170px', background:'#f9f9f9' }}>
                <img
                  src={product.image} alt={product.name}
                  style={{ width:'100%', height:'100%', objectFit:'cover' }}
                  onError={e => { e.target.style.display='none'; }}
                />
                {discount > 0 && (
                  <span style={{ position:'absolute', top:'8px', left:'8px', background:'#cc0c39', color:'white', fontSize:'10px', fontWeight:'700', padding:'2px 6px', borderRadius:'4px' }}>
                    {discount}% OFF
                  </span>
                )}
                {product.tryOnAvailable && (
                  <span style={{ position:'absolute', bottom:'8px', right:'8px', background:'rgba(255,153,0,0.92)', color:'#232f3e', fontSize:'9px', fontWeight:'700', padding:'2px 6px', borderRadius:'4px', display:'flex', alignItems:'center', gap:'2px' }}>
                    <CameraAltIcon style={{ fontSize:'10px' }} /> Try On
                  </span>
                )}
              </div>
              <div style={{ padding:'10px' }}>
                {product.brand && (
                  <p style={{ margin:'0 0 2px', fontSize:'10px', color:'#888', fontWeight:'600', textTransform:'uppercase', letterSpacing:'0.5px' }}>
                    {product.brand}
                  </p>
                )}
                <p style={{ margin:'0 0 4px', fontSize:'13px', fontWeight:'600', color:'#232f3e', lineHeight:'1.3', overflow:'hidden', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>
                  {product.name}
                </p>
                <div style={{ display:'flex', alignItems:'center', gap:'4px', marginBottom:'4px' }}>
                  <span style={{ background:'#388e3c', color:'white', fontSize:'10px', fontWeight:'700', padding:'1px 5px', borderRadius:'3px', display:'flex', alignItems:'center', gap:'1px' }}>
                    {product.rating} <StarIcon style={{ fontSize:'10px' }} />
                  </span>
                  <span style={{ fontSize:'10px', color:'#888' }}>({product.reviews.toLocaleString()})</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                  <span style={{ fontWeight:'700', fontSize:'15px', color:'#232f3e' }}>₹{product.price.toLocaleString()}</span>
                  {product.originalPrice > product.price && (
                    <span style={{ fontSize:'11px', color:'#aaa', textDecoration:'line-through' }}>₹{product.originalPrice.toLocaleString()}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecommendationEngine;
