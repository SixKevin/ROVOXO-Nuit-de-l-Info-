// Mentions légales (LCEN, art. 6-III) et politique de confidentialité (RGPD).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/Layout.jsx';
import { useI18n } from '../i18n/index.jsx';

export const LEGAL = {
  team: 'ROVOXO',
  members: 'Kevin, Gabin, Gabriel et Nolan',
  school: 'IUT de Calais — Université du Littoral Côte d\'Opale (BUT Informatique)',
  director: 'Kevin SIX',
  email: 'kevin.six@etu.univ-littoral.fr', 
  site: 'https://rovoxo-nuit-de-l-info.netlify.app',
  repo: 'https://github.com/SixKevin/ROVOXO-Nuit-de-l-Info-',
  updated: '4 décembre 2026',
  updatedEn: 'December 4, 2026',
  keepUntil: '31/12/2027',
  keepUntilEn: 'December 31, 2027'
};

const HOST = {
  name: 'Netlify, Inc.',
  address: '101 2nd Street, 5th Floor, San Francisco, CA 94105, États-Unis',
  addressEn: '101 2nd Street, 5th Floor, San Francisco, CA 94105, United States',
  phone: '+1 415 691 1573',
  url: 'https://www.netlify.com'
};

function Contact() {
  const { lang } = useI18n();
  if (LEGAL.email) return <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>;
  return <em>{lang === 'en' ? '[contact address to be completed]' : '[adresse de contact à compléter]'}</em>;
}

const Ext = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

/* ───────────── Mentions légales ───────────── */
export function LegalNotice() {
  const { lang } = useI18n();
  const en = lang === 'en';
  usePageTitle(en ? 'Legal notice' : 'Mentions légales');
  return (
    <div className="page container--narrow prose-block stack legal" style={{ '--stack': 'var(--sp-5)' }}>
      <h1>{en ? 'Legal notice' : 'Mentions légales'}</h1>
      <p className="lead">
        {en
          ? 'The Museum of Memories from the Future is a non-commercial student project created during the Nuit de l\'Info 2026.'
          : 'Le Musée des Souvenirs du Futur est un projet étudiant non commercial, réalisé pendant la Nuit de l\'Info 2026.'}
      </p>

      <section className="stack">
        <h2>{en ? 'Publisher' : 'Éditeur du site'}</h2>
        <p>
          {en ? 'Team' : 'Équipe'} {LEGAL.team} ({LEGAL.members}), {en ? 'students at' : 'étudiants à l\''}{LEGAL.school}.
          {' '}{en ? 'Non-professional publishers, acting in a personal capacity.' : 'Éditeurs non professionnels, agissant à titre personnel.'}
        </p>
        <p>{en ? 'Publication director' : 'Directeur de la publication'} : {LEGAL.director}</p>
        <p>{en ? 'Contact' : 'Contact'} : <Contact /></p>
        <p>
          {en
            ? 'This site is not an official website of the Nuit de l\'Info, the IUT de Calais or the Université du Littoral Côte d\'Opale.'
            : 'Ce site n\'est pas un site officiel de la Nuit de l\'Info, de l\'IUT de Calais ou de l\'Université du Littoral Côte d\'Opale.'}
        </p>
      </section>

      <section className="stack">
        <h2>{en ? 'Hosting' : 'Hébergeur'}</h2>
        <p>
          {HOST.name}, {en ? HOST.addressEn : HOST.address}. {en ? 'Phone' : 'Téléphone'} : {HOST.phone}.
          {' '}<Ext href={HOST.url}>netlify.com</Ext>
        </p>
      </section>

      <section className="stack">
        <h2>{en ? 'Intellectual property' : 'Propriété intellectuelle'}</h2>
        <p>
          {en
            ? 'Texts, illustrations and code of the museum were created by the ROVOXO team. Exhibits marked "Memory from the future" are fiction; exhibits marked "Real" cite their sources. Reproduction is allowed for non-commercial use, citing the source.'
            : 'Les textes, illustrations et le code du musée ont été créés par l\'équipe ROVOXO. Les pièces « Souvenir du futur » sont des fictions ; les pièces « Réel » citent leurs sources. La reproduction est autorisée pour un usage non commercial, en citant la source.'}
        </p>
        <p>
          {en
            ? 'The Litha Espresso and Decathlon names and logos belong to their owners and are used only for the partner challenges of the Nuit de l\'Info. Fonts: Atkinson Hyperlegible, Libre Caslon Display, Libre Caslon Text and Orbitron, under the SIL Open Font License.'
            : 'Les noms et logos Litha Espresso et Decathlon appartiennent à leurs propriétaires et sont utilisés uniquement dans le cadre des défis partenaires de la Nuit de l\'Info. Polices : Atkinson Hyperlegible, Libre Caslon Display, Libre Caslon Text et Orbitron, sous licence SIL Open Font License.'}
        </p>
        <p>{en ? 'Source code' : 'Code source'} : <Ext href={LEGAL.repo}>GitHub</Ext></p>
      </section>

      <section className="stack">
        <h2>{en ? 'Artificial intelligence' : 'Intelligence artificielle'}</h2>
        <p>
          {en
            ? 'Écho, the museum guide, is an artificial intelligence (Google Gemini). Its answers are generated automatically and may contain mistakes: check important information against the sources.'
            : 'Écho, le guide du musée, est une intelligence artificielle (Google Gemini). Ses réponses sont générées automatiquement et peuvent contenir des erreurs : vérifiez les informations importantes auprès des sources.'}
        </p>
      </section>

      <section className="stack">
        <h2>{en ? 'Personal data' : 'Données personnelles'}</h2>
        <p>
          {en ? 'See our ' : 'Voir notre '}
          <Link to="/confidentialite">{en ? 'privacy policy' : 'politique de confidentialité'}</Link>.
        </p>
      </section>
      <p className="legal__updated">{en ? `Last updated: ${LEGAL.updatedEn}` : `Dernière mise à jour : ${LEGAL.updated}`}</p>
    </div>
  );
}

/* ───────────── Confidentialité (RGPD) ───────────── */
const STORAGE = [
  ['msf.visitorId', 'Identifiant de visiteur aléatoire (ex. v_3f9a…), pour retrouver votre progression', 'Random visitor ID (e.g. v_3f9a…), to keep your progress'],
  ['msf.prefs', 'Réglages d\'accessibilité (taille du texte, contraste, animations, voix…)', 'Accessibility settings (text size, contrast, motion, voice…)'],
  ['msf.lang', 'Langue choisie (FR / EN)', 'Chosen language (FR / EN)'],
  ['msf.litha', 'Réglages de la machine à café (boisson, thème, son…)', 'Coffee machine settings (drink, theme, sound…)'],
  ['msf.customTour', 'Votre visite sur mesure', 'Your custom tour'],
  ['msf.secret', 'Salle secrète découverte', 'Secret room unlocked']
];

function clearLocalData() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith('msf.')).forEach((k) => localStorage.removeItem(k));
    return true;
  } catch { return false; }
}

export function Privacy() {
  const { lang } = useI18n();
  const en = lang === 'en';
  const [cleared, setCleared] = useState(false);
  usePageTitle(en ? 'Privacy policy' : 'Politique de confidentialité');

  return (
    <div className="page container--narrow prose-block stack legal" style={{ '--stack': 'var(--sp-5)' }}>
      <h1>{en ? 'Privacy policy' : 'Politique de confidentialité'}</h1>
      <p className="lead">
        {en
          ? 'In short: no account, no advertising, no tracking cookies, no audience measurement. The museum only keeps what it needs to work.'
          : 'En bref : pas de compte, pas de publicité, pas de cookies de suivi, pas de mesure d\'audience. Le musée ne garde que ce qui lui sert à fonctionner.'}
      </p>

      <section className="stack">
        <h2>{en ? 'Data controller' : 'Responsable du traitement'}</h2>
        <p>{en ? 'Team' : 'Équipe'} {LEGAL.team}, {en ? 'represented by' : 'représentée par'} {LEGAL.director}. {en ? 'Contact' : 'Contact'} : <Contact /></p>
      </section>

      <section className="stack">
        <h2>{en ? 'What is stored in your browser' : 'Ce qui est enregistré dans votre navigateur'}</h2>
        <p>
          {en
            ? 'The site uses your browser\'s local storage (not cookies) only for the following, which are necessary for the features you use. They never leave your device, except the visitor ID (see below). No consent banner is needed for this kind of storage.'
            : 'Le site utilise le stockage local de votre navigateur (pas de cookies), uniquement pour les éléments suivants, nécessaires aux fonctions que vous utilisez. Ils ne quittent pas votre appareil, sauf l\'identifiant de visiteur (voir plus bas). Ce type de stockage ne nécessite pas de bandeau de consentement.'}
        </p>
        <div className="legal__table-wrap">
          <table className="legal__table">
            <thead><tr><th scope="col">{en ? 'Key' : 'Clé'}</th><th scope="col">{en ? 'Purpose' : 'À quoi ça sert'}</th></tr></thead>
            <tbody>
              {STORAGE.map(([k, fr, enTxt]) => <tr key={k}><td><code>{k}</code></td><td>{en ? enTxt : fr}</td></tr>)}
            </tbody>
          </table>
        </div>
        <p>
          {en ? 'Other site modules may store their own settings in the same way, with keys starting with ' : 'Les autres modules du site peuvent enregistrer leurs réglages de la même façon, avec des clés commençant par '}<code>msf.</code>
        </p>
        <p>
          <button type="button" className="btn btn--ghost" onClick={() => setCleared(clearLocalData())}>
            {en ? 'Erase my data from this browser' : 'Effacer mes données de ce navigateur'}
          </button>
        </p>
        <p role="status" className="legal__status">
          {cleared ? (en ? 'Done: your settings and progress have been erased from this browser. Reload the page to start over.' : 'C\'est fait : vos réglages et votre progression ont été effacés de ce navigateur. Rechargez la page pour repartir de zéro.') : ''}
        </p>
      </section>

      <section className="stack">
        <h2>{en ? 'What our server stores' : 'Ce que notre serveur enregistre'}</h2>
        <p>
          {en
            ? 'To count the collective memory, the server keeps, for each random visitor ID: its creation date, the list of exhibits you restored and the date of the last restoration. No name, e-mail or IP address is stored with it. Once the ID is erased from your browser, nobody can link this record to you.'
            : 'Pour compter la mémoire collective, le serveur garde, pour chaque identifiant de visiteur aléatoire : sa date de création, la liste des pièces que vous avez restaurées et la date de la dernière restauration. Aucun nom, e-mail ou adresse IP n\'y est associé. Une fois l\'identifiant effacé de votre navigateur, plus personne ne peut relier cet enregistrement à vous.'}
        </p>
        <p>
          {en
            ? 'To protect the site against abuse, your IP address is used for a few minutes to limit the number of requests, in memory only, without being saved.'
            : 'Pour protéger le site contre les abus, votre adresse IP sert quelques minutes à limiter le nombre de requêtes, en mémoire uniquement, sans être enregistrée.'}
        </p>
        <p>
          {en ? `These records are kept while the project is online, and at the latest until ${LEGAL.keepUntilEn}.` : `Ces enregistrements sont conservés pendant la mise en ligne du projet, et au plus tard jusqu'au ${LEGAL.keepUntil}.`}
          {' '}{en ? 'Legal basis: our legitimate interest in running and securing the museum (GDPR art. 6.1.f).' : 'Base légale : notre intérêt légitime à faire fonctionner et à sécuriser le musée (RGPD, art. 6.1.f).'}
        </p>
      </section>

      <section className="stack">
        <h2>{en ? 'Questions asked to Écho' : 'Questions posées à Écho'}</h2>
        <p>
          {en
            ? 'When you ask Écho a question, its text and the exhibit you are viewing are sent to Google\'s Gemini API to generate the answer. We do not store your questions. For users in the European Union, Google states that it does not use this content to improve its products, and only keeps it for a limited time to detect abuse.'
            : 'Quand vous posez une question à Écho, son texte et la pièce que vous consultez sont envoyés à l\'API Gemini de Google pour générer la réponse. Nous n\'enregistrons pas vos questions. Pour les utilisateurs de l\'Union européenne, Google indique ne pas utiliser ces contenus pour améliorer ses produits et ne les conserver qu\'un temps limité pour détecter les abus.'}
        </p>
        <p><strong>{en ? 'Please do not type personal information (name, address, health…) in your questions.' : 'Merci de ne pas écrire d\'informations personnelles (nom, adresse, santé…) dans vos questions.'}</strong></p>
      </section>

      <section className="stack">
        <h2>{en ? 'Service providers' : 'Prestataires'}</h2>
        <ul>
          <li>
            <strong>Netlify, Inc.</strong> {en ? '(United States): hosting of the site and the server. Like any host, Netlify technically processes connection data (IP address, browser) to deliver pages.' : '(États-Unis) : hébergement du site et du serveur. Comme tout hébergeur, Netlify traite techniquement des données de connexion (adresse IP, navigateur) pour afficher les pages.'}
            {' '}<Ext href="https://www.netlify.com/privacy/">{en ? 'Netlify privacy policy' : 'Politique de Netlify'}</Ext>
          </li>
          <li>
            <strong>Google</strong> {en ? '(Gemini API): generation of Écho\'s answers.' : '(API Gemini) : génération des réponses d\'Écho.'}
            {' '}<Ext href="https://ai.google.dev/gemini-api/terms">{en ? 'Gemini API terms' : 'Conditions de l\'API Gemini'}</Ext>
          </li>
        </ul>
        <p>
          {en
            ? 'These providers may process data outside the European Union. These transfers are covered by the safeguards provided by the GDPR (European Commission standard contractual clauses or the EU–US Data Privacy Framework), according to each provider\'s commitments.'
            : 'Ces prestataires peuvent traiter des données hors de l\'Union européenne. Ces transferts sont encadrés par les garanties prévues par le RGPD (clauses contractuelles types de la Commission européenne ou cadre de protection des données UE–États-Unis), selon les engagements de chaque prestataire.'}
        </p>
        <p>
          {en
            ? 'Fonts are served by our own site: no request is made to Google Fonts.'
            : 'Les polices sont servies par notre propre site : aucune requête n\'est faite à Google Fonts.'}
        </p>
      </section>

      <section className="stack">
        <h2>{en ? 'Your rights' : 'Vos droits'}</h2>
        <p>
          {en
            ? 'You have the right to access, rectify and erase your data, to object to and restrict its processing. The simplest way: use the "Erase my data" button above. For any request, write to us: '
            : 'Vous disposez d\'un droit d\'accès, de rectification, d\'effacement, d\'opposition et de limitation du traitement de vos données. Le plus simple : utilisez le bouton « Effacer mes données » ci-dessus. Pour toute demande, écrivez-nous : '}
          <Contact />.
        </p>
        <p>
          {en
            ? 'If you think your rights are not respected, you can file a complaint with the CNIL (French data protection authority), 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, '
            : 'Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL, 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, '}
          <Ext href="https://www.cnil.fr/fr/plaintes">cnil.fr</Ext>.
        </p>
      </section>
      <p className="legal__updated">{en ? `Last updated: ${LEGAL.updatedEn}` : `Dernière mise à jour : ${LEGAL.updated}`}</p>
    </div>
  );
}
