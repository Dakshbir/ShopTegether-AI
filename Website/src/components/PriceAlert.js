import React, { Component } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import TrendingDownIcon from '@material-ui/icons/TrendingDown';
import CheckCircleIcon from '@material-ui/icons/CheckCircle';

class PriceAlert extends Component {
  static contextType = LanguageContext;

  render() {
    const { product } = this.props;
    const { t } = this.context;
    const discount = Math.round((1 - product.price / product.originalPrice) * 100);

    if (discount < 10) return null;

    // Mock price intelligence data
    const priceData = {
      amazon: product.price,
      flipkart: product.price + Math.round(product.price * 0.08),
      myntra: product.price + Math.round(product.price * 0.05),
    };

    return (
      <div style={{ marginBottom: '16px' }}>
        {/* Price Drop Alert */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(56,142,60,0.08)',
          border: '1px solid rgba(56,142,60,0.2)',
          borderRadius: '8px',
          padding: '8px 12px',
          marginBottom: '8px'
        }}>
          <TrendingDownIcon style={{ color: '#388e3c', fontSize: '20px' }} />
          <span style={{ color: '#388e3c', fontSize: '13px', fontWeight: '600' }}>
            {t.priceDropAlert} {discount}% {this.context.language === 'en' ? 'lower than last month' : 'पिछले महीने से कम'}
          </span>
        </div>

        {/* Best Price Badge */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(255,153,0,0.08)',
          border: '1px solid rgba(255,153,0,0.2)',
          borderRadius: '8px',
          padding: '8px 12px',
          marginBottom: '8px'
        }}>
          <CheckCircleIcon style={{ color: '#FF9900', fontSize: '20px' }} />
          <span style={{ color: '#FF9900', fontSize: '13px', fontWeight: '600' }}>
            {t.bestPrice}
          </span>
        </div>

        {/* Price Comparison */}
        <div style={{
          background: '#fafafa',
          borderRadius: '8px',
          padding: '10px 12px',
          fontSize: '12px'
        }}>
          <div style={{ fontWeight: '600', color: '#232f3e', marginBottom: '6px', fontSize: '13px' }}>
            {this.context.language === 'en' ? 'Price Comparison:' : 'कीमत तुलना:'}
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span>Amazon: <b style={{ color: '#388e3c' }}>₹{priceData.amazon.toLocaleString()}</b></span>
            <span>Flipkart: <b>₹{priceData.flipkart.toLocaleString()}</b></span>
            <span>Myntra: <b>₹{priceData.myntra.toLocaleString()}</b></span>
          </div>
        </div>
      </div>
    );
  }
}

export default PriceAlert;
