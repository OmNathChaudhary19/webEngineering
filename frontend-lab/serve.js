import express from 'express';
import path from 'node:path';

const app = express();
const dist = path.resolve('dist');

app.use('/assets', express.static(path.join(dist, 'assets'), {
  immutable: true, maxAge: '1y', // hashed files
}));
app.use(express.static(dist, {
  setHeaders: (res, file) => { if (file.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache'); },
}));
app.get('/{*splat}', (_req, res) => { // SPA fallback (Express 5 syntax)
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(dist, 'index.html'));
});
app.listen(4000, () => console.log('http://localhost:4000'));
