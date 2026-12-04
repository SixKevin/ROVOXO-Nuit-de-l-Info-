// Photo d'une pièce (Wikimedia Commons, licences libres) posée dans la plaque d'exposition.
// Si la photo ne charge pas (hors ligne, fichier renommé), on retombe sur l'icône d'origine.
import { useState } from 'react';
import Icon from './Icon.jsx';
import { useI18n } from '../i18n/index.jsx';

const COMMONS = 'https://commons.wikimedia.org/wiki/';
export const imageUrl = (file, width = 640) => `${COMMONS}Special:FilePath/${encodeURIComponent(file)}?width=${width}`;
export const imagePage = (file) => `${COMMONS}File:${encodeURIComponent(file)}`;

export default function PlateImage({ media, iconSize = 44, strokeWidth = 1.4, width = 640, className = 'plate-img', fallback }) {
  const [failed, setFailed] = useState(false);
  const file = media?.image?.file;
  if (!file || failed) return fallback || <Icon name={media?.icon} size={iconSize} strokeWidth={strokeWidth} />;
  return (
    <img className={className} src={imageUrl(file, width)} alt="" loading="lazy" decoding="async"
      referrerPolicy="no-referrer" onError={() => setFailed(true)} />
  );
}

/** Crédit sous une photo : auteur, licence, lien vers la page du fichier (où figure la licence complète). */
export function ImageCredit({ media, className = 'plate-credit' }) {
  const { lang } = useI18n();
  const img = media?.image;
  if (!img?.file) return null;
  const en = lang === 'en';
  return (
    <p className={className}>
      {img.illustrative && <span>{en ? 'Illustrative photo. ' : 'Photo d\'illustration. '}</span>}
      <a href={imagePage(img.file)} target="_blank" rel="noopener noreferrer">
        {en ? 'Photo' : 'Photo'}{img.author ? ` : ${img.author}` : ''}
      </a>
      {img.license ? ` · ${img.license}` : ` · ${en ? 'free licence, see source' : 'licence libre, voir la source'}`}
      {' · Wikimedia Commons'}
    </p>
  );
}
