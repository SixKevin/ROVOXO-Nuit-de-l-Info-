// Les outils du serveur MCP. Ils appellent directement server/core, pas l'API HTTP.
import { z } from 'zod';
import * as museum from '../../core/museum.js';
import * as visitors from '../../core/visitors.js';
import { askGuide } from '../../core/ai.js';

const lang = z.enum(['fr', 'en']).optional().describe('Langue des textes : fr (défaut) ou en');

// réponse MCP : du JSON en texte
const ok = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const fail = (message) => ({ isError: true, content: [{ type: 'text', text: message }] });

export function registerTools(server) {
  server.registerTool(
    'lister_salles',
    {
      title: 'Lister les salles',
      description: 'Liste les 6 salles du musée avec le nombre de pièces de chacune.',
      inputSchema: { lang }
    },
    async ({ lang }) => ok(museum.listHalls(lang))
  );

  server.registerTool(
    'rechercher_pieces',
    {
      title: 'Rechercher des pièces',
      description:
        'Recherche des pièces par mots-clés (q) et/ou filtres : salle, type, origine, époque (passe = réel, futur = imaginé), années.',
      inputSchema: {
        q: z.string().min(2).optional().describe('Mots-clés (2 caractères minimum)'),
        hall: z.string().optional().describe('Id de salle : sante, energie, numerique, espace, collectifs, insolite'),
        type: z.enum(museum.ENUMS.types).optional(),
        origin: z.enum(museum.ENUMS.origins).optional(),
        era: z.enum(museum.ENUMS.eras).optional().describe('passe = réel, futur = souvenir du futur'),
        from: z.number().int().optional().describe('Année minimum'),
        to: z.number().int().optional().describe('Année maximum'),
        limit: z.number().int().min(1).max(50).optional(),
        lang
      }
    },
    async ({ lang, ...filters }) => ok(museum.listExhibits({ ...filters, lang }))
  );

  server.registerTool(
    'consulter_piece',
    {
      title: 'Consulter une pièce',
      description: "Renvoie la fiche complète d'une pièce (histoire, impact, sources, détails) avec les pièces liées.",
      inputSchema: { id: z.string().describe('Id de la pièce, ex : crispr-cas9'), lang }
    },
    async ({ id, lang }) => {
      const piece = museum.getExhibit(id, lang);
      if (!piece) return fail(`Pièce inconnue : ${id}. Utilise rechercher_pieces pour trouver un id.`);
      return ok({ ...piece, related: museum.getRelated(id, 4, lang) });
    }
  );

  server.registerTool(
    'frise',
    {
      title: 'Frise chronologique',
      description: 'Frise de 2006 à 2046. Avant 2026 les pièces sont réelles, après ce sont des souvenirs du futur.',
      inputSchema: { lang }
    },
    async ({ lang }) => ok(museum.getTimeline(lang))
  );

  server.registerTool(
    'lister_visites',
    {
      title: 'Lister les visites guidées',
      description: 'Liste les visites guidées (express, hasards heureux, jeune public…).',
      inputSchema: { lang }
    },
    async ({ lang }) => ok(museum.listTours(lang))
  );

  server.registerTool(
    'consulter_visite',
    {
      title: 'Consulter une visite',
      description: "Détail d'une visite guidée : étapes et narration d'Écho.",
      inputSchema: { id: z.string().describe('Id de la visite, ex : express'), lang }
    },
    async ({ id, lang }) => {
      const visite = museum.getTour(id, lang);
      return visite ? ok(visite) : fail(`Visite inconnue : ${id}. Utilise lister_visites.`);
    }
  );

  server.registerTool(
    'expo_du_moment',
    {
      title: 'Exposition du moment',
      description: "L'exposition éphémère du jour (elle change chaque jour).",
      inputSchema: { lang }
    },
    async ({ lang }) => ok(museum.getCurrentExhibition(new Date(), lang))
  );

  server.registerTool(
    'etat_memoire',
    {
      title: 'Mémoire collective',
      description: "Statistiques du musée : « L'Humanité se souvient à X % », nombre de restaurations et de visiteurs.",
      inputSchema: {}
    },
    async () => ok(await visitors.getStats())
  );

  server.registerTool(
    'restaurer_souvenir',
    {
      title: 'Restaurer un souvenir',
      description:
        "Restaure une pièce pour un visiteur (elle compte dans la jauge collective). Sans visitor_id, un nouveau visiteur anonyme est créé et son id est renvoyé : à réutiliser aux appels suivants.",
      inputSchema: {
        exhibitId: z.string().describe('Id de la pièce à restaurer'),
        visitor_id: z.string().optional().describe('Id du visiteur (v_...), facultatif')
      }
    },
    async ({ exhibitId, visitor_id }) => {
      try {
        let id = visitor_id;
        if (!id) id = (await visitors.createVisitor()).id;
        const res = await visitors.restoreExhibit(id, exhibitId);
        return ok({ visitorId: id, firstTime: res.firstTime, restoredCount: res.visitor.restored.length, stats: res.stats });
      } catch (err) {
        if (err instanceof visitors.DomainError) return fail(err.message);
        throw err;
      }
    }
  );

  server.registerTool(
    'demander_au_guide',
    {
      title: 'Demander à Écho',
      description: "Pose une question à Écho, le guide IA du musée. On peut préciser une pièce et un niveau.",
      inputSchema: {
        message: z.string().min(1).max(1000),
        exhibitId: z.string().optional(),
        level: z.enum(museum.ENUMS.levels).optional().describe('enfant, ado, adulte, expert ou facile (FALC)'),
        lang
      }
    },
    async ({ message, exhibitId, level, lang }) => ok(await askGuide({ message, exhibitId, level, lang }))
  );
}
