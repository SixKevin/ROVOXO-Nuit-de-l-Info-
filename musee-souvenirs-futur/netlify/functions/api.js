// Adaptateur Netlify : toute l'API Express (/api/* et /mcp) dans une seule function.
import serverless from 'serverless-http';
import { connectLambda } from '@netlify/blobs';
import { createApp } from '../../server/app.js';
import { useBlobs } from '../../server/core/store.js';

const app = createApp();
const run = serverless(app);

const PREFIX = '/.netlify/functions/api';

export const handler = async (event, context) => {
  connectLambda(event); // donne accès à Netlify Blobs en mode Lambda
  await useBlobs();
  // Netlify transmet normalement le chemin d'origine (/api/..., /mcp).
  // Si on reçoit le chemin interne de la function, on le retraduit.
  if (event.path?.startsWith(PREFIX)) {
    const rest = event.path.slice(PREFIX.length) || '/';
    event.path = rest === '/__mcp' ? '/mcp' : '/api' + rest;
  }
  const res = await run(event, context);
  // Le SDK MCP pose Content-Type via writeHead, que serverless-http peut perdre :
  // on rétablit application/json ou text/event-stream d'après le contenu.
  if (event.path === '/mcp' && res && typeof res.body === 'string') {
    const h = res.headers || (res.headers = {});
    const key = Object.keys(h).find((k) => k.toLowerCase() === 'content-type');
    const ct = key ? String(h[key]) : '';
    if (!ct || ct.startsWith('text/plain')) {
      const body = (res.isBase64Encoded ? Buffer.from(res.body, 'base64').toString('utf8') : res.body).trimStart();
      const fixed = body.startsWith('event:') || body.startsWith('data:') ? 'text/event-stream'
        : body.startsWith('{') || body.startsWith('[') ? 'application/json' : null;
      if (fixed) {
        if (key) delete h[key];
        h['content-type'] = fixed;
        for (const k of Object.keys(res.multiValueHeaders || {})) if (k.toLowerCase() === 'content-type') delete res.multiValueHeaders[k];
      }
    }
  }
  return res;
};
