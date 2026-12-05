import { spawn, spawnSync } from 'node:child_process';
import { loadEnv } from 'vite';

const env = loadEnv('development', process.cwd(), 'VITE_');
const port = Number(env.VITE_DEV_PORT || 5175);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('VITE_DEV_PORT должен быть числом от 1 до 65535.');

function listeners() {
  const result = spawnSync('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN', '-t'], { encoding: 'utf8' });
  if (result.error || (result.status !== 0 && result.status !== 1)) throw result.error || new Error('Не удалось проверить занятый порт.');
  return [...new Set(result.stdout.trim().split(/\s+/).filter(Boolean).map(Number))];
}
for (const pid of listeners()) {
  console.log(`Освобождаем порт ${port}: останавливаем процесс ${pid}.`);
  process.kill(pid, 'SIGTERM');
}
for (let attempt = 0; listeners().length; attempt++) {
  if (attempt >= 50) throw new Error(`Порт ${port} не освободился.`);
  await new Promise(resolve => setTimeout(resolve, 100));
}
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js'], { stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => vite.kill(signal));
vite.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
