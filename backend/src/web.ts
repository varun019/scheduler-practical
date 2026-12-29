import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { Router } from 'express';
import { linkExists } from './modules/links/link.service.js';

const distDir = fileURLToPath(new URL('../../frontend/dist', import.meta.url));
const indexHtml = path.join(distDir, 'index.html');
const clientRoutes = ['/', '/login', '/register'];

// Return the SPA with HTTP 404 for unknown routes and booking links.
export function webRoutes(): Router {
  const router = Router();
  if (!existsSync(indexHtml)) return router;

  router.use(express.static(distDir, { index: false, maxAge: '1h' }));
  router.get(clientRoutes, (_req, res) => res.sendFile(indexHtml));
  router.get('/book/:slug', async (req, res) => {
    res.status((await linkExists(req.params.slug)) ? 200 : 404).sendFile(indexHtml);
  });
  router.get('/*path', (_req, res) => res.status(404).sendFile(indexHtml));
  return router;
}
