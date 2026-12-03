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
  return run(event, context);
};
