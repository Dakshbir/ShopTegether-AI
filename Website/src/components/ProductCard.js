import React, { Component } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import StarIcon from '@material-ui/icons/Star';

class ProductCard extends Component {
  static contextType = LanguageContext;

  render() {
    const { product, onShare } = this.props;
    const { language, t } = this.context;
    const discount = Math.round((1 - product.price / product.originalPrice) * 100);
    const name = language === 'hi' && product.nameHi ? product.nameHi : product.name;

    return (
      <div
        style={{
          background: 'white',
          borderRadius: '12px',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          cursor: 'pointer',
          transition: 'transform 0.2s, box-shadow 0.2s',
          display: 'flex',
          flexDirection: 'column'
        }}
        onClick={() => window.location.href = `/product/${product.id}`}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'; }}
      >
        <div style={{ position: 'relative', paddingTop: '100%', background: '#f5f5f5' }}>
          <img
            src={product.image}
            alt={product.name}
            style={{
              position: 'absolute',
              top: 0, left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
            onError={e => { e.target.style.display = 'none'; }}
          />
          {discount > 0 && (
            <div style={{
              position: 'absolute',
              top: '8px',
              left: '8px',
              background: '#cc0c39',
              color: 'white',
              padding: '2px 8px',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              {discount}% {t.off}
            </div>
          )}
          {product.tryOnAvailable && (
            <div style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              background: '#FF9900',
              color: '#232f3e',
              padding: '2px 8px',
              borderRadius: '4px',
              fontSize: '11px',
              fontWeight: 'bold'
            }}>
              {t.tryOn}
            </div>
          )}
        </div>

        <div style={{ padding: '12px', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <p style={{
            margin: '0 0 4px',
            fontSize: '14px',
            fontWeight: '500',
            color: '#232f3e',
            lineHeight: '1.3',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical'
          }}>
            {name}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', margin: '4px 0' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: '#388e3c',
              color: 'white',
              padding: '1px 6px',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              {product.rating} <StarIcon style={{ fontSize: '12px', marginLeft: '2px' }} />
            </div>
            <span style={{ fontSize: '12px', color: '#888' }}>
              ({product.reviews.toLocaleString()} {t.reviews})
            </span>
          </div>

          <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
            <span style={{ fontSize: '18px', fontWeight: '700', color: '#232f3e' }}>
              ₹{product.price.toLocaleString()}
            </span>
            {product.originalPrice > product.price && (
              <span style={{
                fontSize: '13px',
                color: '#999',
                textDecoration: 'line-through',
                marginLeft: '8px'
              }}>
                ₹{product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default ProductCard;
