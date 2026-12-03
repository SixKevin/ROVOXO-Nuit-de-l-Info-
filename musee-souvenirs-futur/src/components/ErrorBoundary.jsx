// Empêche un composant en erreur (ex. un défi) de casser toute la page.
import { Component } from 'react';
import { translate } from '../i18n/index.jsx';
import { getApiLang } from '../api/client.js';

export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info?.componentStack);
  }
  render() {
    if (this.state.error) {
      if (this.props.silent) return null;
      const t = (k) => translate(getApiLang(), k);
      return (
        <div className="state state--error container" role="alert">
          <h2>{t('boundary.title')}</h2>
          <p>{t('boundary.text')}</p>
          <button className="btn" onClick={() => window.location.reload()}>{t('boundary.reload')}</button>
        </div>
      );
    }
    return this.props.children;
  }
}
