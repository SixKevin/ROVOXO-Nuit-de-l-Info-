// Types TypeScript — @rovoxo/litha-coffee-loader
export type LithaDrink = 'espresso' | 'long' | 'cappuccino';
export type LithaMode = 'determinate' | 'indeterminate';
export type LithaState = 'idle' | 'pending' | 'loading' | 'done';

export interface LithaTheme {
  card?: string; text?: string; muted?: string;
  machine?: string; machineShade?: string; outline?: string;
  accent?: string; button?: string; buttonText?: string;
  metal?: string; backdrop?: string; /** couleur de l'afficheur 7 segments */ screen?: string; coffee?: string; coffeeLight?: string; crema?: string;
}

export interface LithaMessages {
  /** « {p} » est remplacé par le pourcentage. */
  title?: string; titleIndeterminate?: string; titleDone?: string;
  loading?: string | string[]; humor?: string[];
  done?: string; error?: string; button?: string;
  /** « {s} » = secondes restantes. */
  buttonCountdown?: string; closingIn?: string;
  progressLabel?: string; indeterminateText?: string; dialogLabel?: string;
}

export interface LithaOptions {
  locale?: 'fr' | 'en';
  drink?: LithaDrink;
  theme?: LithaTheme;
  messages?: LithaMessages;
  /** Ajoute des messages humoristiques à la rotation. */
  humor?: boolean;
  /** Intervalle de rotation des messages (ms, 0 = pas de rotation). Défaut 2600. */
  messageInterval?: number;
  /** Délai avant affichage (anti-clignotement), ms. Défaut 0. */
  delay?: number;
  /** Durée minimale d'affichage une fois visible, ms. Défaut 600. */
  minVisible?: number;
  autoClose?: boolean;
  /** Délai de fermeture après stop(), ms. Défaut 1400. */
  autoCloseDelay?: number;
  /** Affiche le compte à rebours de fermeture sur le bouton. Défaut false. */
  countdown?: boolean;
  closeOnEscape?: boolean;
  closeOnBackdrop?: boolean;
  lockScroll?: boolean;
  /** Ambiance sonore (WebAudio). Désactivée par défaut. */
  sound?: boolean;
  reducedMotion?: 'auto' | 'reduce' | 'no-preference';
  effects?: { steam?: boolean; beans?: boolean };
}

export interface LithaStartOptions { mode?: LithaMode; progress?: number; message?: string; drink?: LithaDrink; }
export interface LithaStopOptions { success?: boolean; message?: string; }

export declare class LithaCoffeeLoader extends HTMLElement {
  static define(tag?: string): void;
  configure(options: LithaOptions): this;
  start(options?: LithaStartOptions): this;
  setProgress(value: number): this;
  setMessage(text: string): this;
  setDrink(drink: LithaDrink): this;
  setTheme(theme: LithaTheme): this;
  setSound(enabled: boolean): this;
  stop(options?: LithaStopOptions): this;
  close(): this;
  track<T>(task: Promise<T> | ((onProgress: (p: number) => void) => Promise<T>), options?: LithaStartOptions): Promise<T>;
  show(options?: LithaStartOptions): this;
  hide(options?: LithaStopOptions): this;
  destroy(): void;
  readonly isOpen: boolean;
  readonly progress: number;
  readonly mode: LithaMode;
  readonly state: LithaState;
  readonly options: LithaOptions;
}

export declare function createLithaLoader(options?: LithaOptions): LithaCoffeeLoader;
export declare const DRINKS: Record<LithaDrink, { label: string; max: number; coffee: string; light: string; crema: string; foam: number }>;
export declare const MESSAGES: Record<'fr' | 'en', Required<LithaMessages>>;
export declare const DEFAULTS: Required<LithaOptions>;
export declare const DEFAULT_THEME: Required<LithaTheme>;
export default createLithaLoader;

declare global {
  interface HTMLElementTagNameMap { 'litha-coffee-loader': LithaCoffeeLoader; }
  interface HTMLElementEventMap {
    'litha-start': CustomEvent<{ mode: LithaMode }>;
    'litha-progress': CustomEvent<{ progress: number }>;
    'litha-done': CustomEvent<{ success: boolean }>;
    'litha-close': CustomEvent<Record<string, never>>;
  }
}
