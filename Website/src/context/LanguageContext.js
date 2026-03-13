import React, { createContext, Component } from 'react';
import en from '../i18n/en';
import hi from '../i18n/hi';

const languages = { en, hi };

export const LanguageContext = createContext();

class LanguageProvider extends Component {
  constructor(props) {
    super(props);
    const savedLang = localStorage.getItem('shoptogetherLang') || 'en';
    this.state = {
      language: savedLang,
      t: languages[savedLang]
    };
  }

  toggleLanguage = () => {
    const newLang = this.state.language === 'en' ? 'hi' : 'en';
    localStorage.setItem('shoptogetherLang', newLang);
    this.setState({ language: newLang, t: languages[newLang] });
  }

  setLanguage = (lang) => {
    localStorage.setItem('shoptogetherLang', lang);
    this.setState({ language: lang, t: languages[lang] });
  }

  render() {
    return (
      <LanguageContext.Provider value={{
        language: this.state.language,
        t: this.state.t,
        toggleLanguage: this.toggleLanguage,
        setLanguage: this.setLanguage
      }}>
        {this.props.children}
      </LanguageContext.Provider>
    );
  }
}

export default LanguageProvider;
