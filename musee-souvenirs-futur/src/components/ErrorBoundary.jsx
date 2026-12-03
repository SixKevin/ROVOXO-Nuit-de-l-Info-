// Empêche un composant en erreur (ex. un défi) de casser toute la page.
import { Component } from 'react';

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
      return (
        <div className="state state--error container" role="alert">
          <h2>Cette salle est momentanément fermée</h2>
          <p>Un problème d'affichage est survenu. Rechargez la page pour réessayer.</p>
          <button className="btn" onClick={() => window.location.reload()}>Recharger la page</button>
        </div>
      );
    }
    return this.props.children;
  }
}
