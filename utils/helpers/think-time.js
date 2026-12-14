import { sleep } from 'k6';
import { ENV } from '../config/env.js';

// Think time: simula o tempo que uma pessoa real leva para ler a tela / decidir o próximo passo.
// Sorteia um valor entre THINK_TIME_MIN e THINK_TIME_MAX para não gerar requisições "sincronizadas".
export function thinkTime() {
  const seconds = ENV.THINK_TIME_MIN + Math.random() * (ENV.THINK_TIME_MAX - ENV.THINK_TIME_MIN);
  sleep(seconds);
}
