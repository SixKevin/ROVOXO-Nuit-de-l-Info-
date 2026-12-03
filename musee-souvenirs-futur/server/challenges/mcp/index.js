// Défi MCP (Kevin) : un serveur MCP qui expose le musée à n'importe quelle IA.
// Mode "stateless" : on crée un serveur + un transport par requête,
// obligatoire sur Netlify (function serverless, pas de connexion qui reste ouverte).
import { Router } from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { registerTools } from './tools.js';

const router = Router();

function createServer() {
  const server = new McpServer(
    { name: 'musee-souvenirs-du-futur', version: '0.1.0' },
    {
      instructions:
        "Musée des Souvenirs du Futur (Nuit de l'Info 2026) : 24 pièces de 2006 à 2046. Avant 2026 les pièces sont réelles et sourcées, après ce sont des souvenirs du futur imaginés. Commence par lister_salles ou rechercher_pieces."
    }
  );
  registerTools(server);
  return server;
}

router.post('/', async (req, res) => {
  try {
    const server = createServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on('close', () => {
      transport.close();
      server.close();
    });
    // Sur Netlify (serverless-http) req.rawHeaders est vide alors que le transport MCP le lit :
    // sans ça il ne voit ni le Content-Type ni le Host (erreurs 415 / 400).
    if (!req.rawHeaders?.length) req.rawHeaders = Object.entries(req.headers).flat();
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body); // le body est déjà lu par express.json()
  } catch (err) {
    console.error('[mcp]', err);
    if (!res.headersSent) {
      res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Erreur interne' }, id: null });
    }
  }
});

// pas de sessions ni de flux SSE en stateless
const notAllowed = (req, res) =>
  res.status(405).json({ jsonrpc: '2.0', error: { code: -32000, message: 'Méthode non autorisée' }, id: null });
router.get('/', notAllowed);
router.delete('/', notAllowed);

export default { name: 'mcp', mount: '/mcp', router };
