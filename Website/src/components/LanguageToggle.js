import React, { Component } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import TranslateIcon from '@material-ui/icons/Translate';

class LanguageToggle extends Component {
  static contextType = LanguageContext;

  render() {
    const { language, toggleLanguage } = this.context;

    return (
      <div
        onClick={toggleLanguage}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '8px 16px',
          borderRadius: '24px',
          border: '2px solid #FF9900',
          cursor: 'pointer',
          background: 'white',
          color: '#232f3e',
          fontWeight: '600',
          fontSize: '14px',
          transition: 'all 0.2s',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}
      >
        <TranslateIcon style={{ fontSize: '20px', color: '#FF9900' }} />
        {language === 'en' ? 'हिंदी में बदलें' : 'Switch to English'}
      </div>
    );
  }
}

export default LanguageToggle;
