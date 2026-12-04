// Fenêtre « Avant d'entrer dans la salle » : le visiteur choisit son niveau.
// <dialog> natif : focus piégé, Échap pour fermer, retour du focus au déclencheur.
import { useEffect, useRef } from 'react';
import { useDk } from './i18n.js';
import DkIcon from './DkIcon.jsx';

export default function LevelDialog({ open, productName, current, onChoose, onClose }) {
  const { t } = useDk();
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal?.();
    if (!open && d.open) d.close();
  }, [open]);

  const options = [
    { id: 'debutant', icon: 'book' },
    { id: 'expert', icon: 'gear' }
  ];

  return (
    <dialog ref={ref} className="dk-dialog" aria-labelledby="dk-dialog-t" aria-describedby="dk-dialog-d"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="dk-dialog__inner">
        <p className="dk-kicker">{t('dialog.kicker')}</p>
        <h2 id="dk-dialog-t" className="dk-dialog__title">{productName}</h2>
        <p id="dk-dialog-d" className="dk-dialog__lead">{t('dialog.question')}</p>
        <div className="dk-dialog__choices">
          {options.map((o) => (
            <button key={o.id} type="button" className={`dk-choice ${current === o.id ? 'is-current' : ''}`}
              onClick={() => onChoose(o.id)} autoFocus={current === o.id}>
              <DkIcon name={o.icon} size={30} strokeWidth={1.4} />
              <span className="dk-choice__title">{t(`dialog.${o.id}.title`)}</span>
              <span className="dk-choice__text">{t(`dialog.${o.id}.text`)}</span>
            </button>
          ))}
        </div>
        <p className="dk-dialog__foot">{t('dialog.foot')}</p>
        <button type="button" className="icon-btn dk-dialog__close" aria-label={t('dialog.close')} onClick={onClose}>
          <DkIcon name="close" size={22} />
        </button>
      </div>
    </dialog>
  );
}
