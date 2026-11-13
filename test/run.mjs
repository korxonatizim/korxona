// Serverni xotiradagi baza bilan ishga tushirib, sinovlarni ketma-ket bajaradi
import { spawn, spawnSync } from 'node:child_process';

const PORT = '4179';
const env = { ...process.env, PGLITE: '1', DEV_CONFIRM: '1', PORT, ADMIN_LOGIN: '+998901000000', ADMIN_PASSWORD: 'sinov-paroli', TELEGRAM_BOT_TOKEN: '', SITE_URL: 'http://localhost:' + PORT, BASE_URL: 'http://localhost:' + PORT };

const srv = spawn(process.execPath, ['server/index.js'], { env, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok, no) => {
  srv.stdout.on('data', (d) => { if (String(d).includes('ishga tushdi')) ok(); });
  srv.on('exit', (c) => no(new Error('Server to\'xtadi: ' + c)));
});

let code = 1;
try {
  code = spawnSync(process.execPath, ['test/e2e.mjs'], { env, stdio: 'inherit' }).status;
  if (code === 0) code = spawnSync(process.execPath, ['test/overflow.mjs'], { env, stdio: 'inherit' }).status;
} finally {
  srv.removeAllListeners('exit');
  srv.kill();
}
process.exit(code);
