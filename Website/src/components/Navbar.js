import React, { Component } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import { IconButton, Badge } from '@material-ui/core';
import ShoppingCartIcon from '@material-ui/icons/ShoppingCart';
import TranslateIcon from '@material-ui/icons/Translate';
import StorefrontIcon from '@material-ui/icons/Storefront';

class Navbar extends Component {
  static contextType = LanguageContext;

  goTo = (path) => {
    window.location.href = path;
  }

  getCartCount = () => {
    try {
      const cart = JSON.parse(localStorage.getItem('shopTogether_cart') || '[]');
      return cart.reduce((sum, item) => sum + (item.qty || 1), 0);
    } catch (e) { return 0; }
  }

  render() {
    const { t, language, toggleLanguage } = this.context;
    const cartCount = this.getCartCount();

    return (
      <nav style={{
        background: 'linear-gradient(135deg, #232f3e 0%, #37475a 100%)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '64px',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
          onClick={() => this.goTo('/')}>
          <StorefrontIcon style={{ color: '#FF9900', fontSize: '28px' }} />
          <span style={{
            color: 'white',
            fontSize: '20px',
            fontWeight: 'bold',
            letterSpacing: '0.5px'
          }}>
            {t.appName}
          </span>
          <span style={{
            background: '#FF9900',
            color: '#232f3e',
            fontSize: '10px',
            fontWeight: 'bold',
            padding: '2px 6px',
            borderRadius: '4px',
            marginLeft: '4px'
          }}>AI</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <div
            onClick={() => this.goTo('/shop')}
            style={{
              color: 'white',
              padding: '8px 16px',
              cursor: 'pointer',
              borderRadius: '4px',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'background 0.2s'
            }}
            onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.1)'}
            onMouseLeave={e => e.target.style.background = 'transparent'}
          >
            {t.shop}
          </div>
          <div
            onClick={() => this.goTo('/tryon')}
            style={{
              color: 'white',
              padding: '8px 16px',
              cursor: 'pointer',
              borderRadius: '4px',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'background 0.2s'
            }}
            onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.1)'}
            onMouseLeave={e => e.target.style.background = 'transparent'}
          >
            {t.tryOn}
          </div>

          <IconButton
            onClick={() => this.goTo('/checkout')}
            style={{ color: 'white', padding: '8px', marginLeft: '4px' }}
            title="Cart"
          >
            <Badge badgeContent={cartCount} color="error" max={99}>
              <ShoppingCartIcon style={{ fontSize: '24px' }} />
            </Badge>
          </IconButton>

          <div
            onClick={toggleLanguage}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color: 'white',
              padding: '6px 12px',
              cursor: 'pointer',
              borderRadius: '20px',
              border: '1px solid rgba(255,255,255,0.3)',
              fontSize: '13px',
              fontWeight: '600',
              marginLeft: '8px',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => e.target.style.borderColor = '#FF9900'}
            onMouseLeave={e => e.target.style.borderColor = 'rgba(255,255,255,0.3)'}
          >
            <TranslateIcon style={{ fontSize: '18px' }} />
            {language === 'en' ? 'हिंदी' : 'English'}
          </div>
        </div>
      </nav>
    );
  }
}

export default Navbar;
