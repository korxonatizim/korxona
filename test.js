import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = 'http://localhost:4100';

// Har bir test: nomi va foydalanuvchilar bosqichlari
const TESTLAR = {
  load: {
    nom: 'LOAD (qisqa)',
    boshlanish: '0s',
    bosqichlar: [
      { duration: '2s', target: 20 },
      { duration: '6s', target: 20 },
      { duration: '2s', target: 0 },
    ],
  },
  stress: {
    nom: 'STRESS (qisqa)',
    boshlanish: '12s',
    bosqichlar: [
      { duration: '4s', target: 50 },
      { duration: '4s', target: 100 },
      { duration: '4s', target: 200 },
      { duration: '2s', target: 0 },
    ],
  },
  spike: {
    nom: 'SPIKE (qisqa)',
    boshlanish: '28s',
    bosqichlar: [
      { duration: '2s', target: 10 },
      { duration: '1s', target: 200 },
      { duration: '6s', target: 200 },
      { duration: '1s', target: 10 },
      { duration: '3s', target: 10 },
    ],
  },
  soak: {
    nom: 'SOAK (namoyish, 20 soniya)',
    boshlanish: '43s',
    bosqichlar: [
      { duration: '2s', target: 30 },
      { duration: '20s', target: 30 },
      { duration: '2s', target: 0 },
    ],
  },
};

const scenarios = {};
const thresholds = {};

for (const [kalit, t] of Object.entries(TESTLAR)) {
  scenarios[kalit] = {
    executor: 'ramping-vus',
    startTime: t.boshlanish,
    stages: t.bosqichlar,
    gracefulRampDown: '5s',
    gracefulStop: '5s',
  };
  thresholds[`http_req_duration{scenario:${kalit}}`] = ['p(95)<2000'];
  thresholds[`http_req_failed{scenario:${kalit}}`] = ['rate<0.01'];
  thresholds[`http_reqs{scenario:${kalit}}`] = ['count>0'];
}

export const options = { scenarios, thresholds, discardResponseBodies: true };

export default function () {
  for (const path of ['/', '/health', '/api/state']) {
    const res = http.get(BASE + path);
    check(res, { 'status 200': (r) => r.status === 200 });
  }
  sleep(1);
}

export function handleSummary(data) {
  const m = data.metrics;
  let matn = '\n=============== UMUMIY TEST NATIJALARI ===============\n';
  let hammasi = true;

  for (const [kalit, t] of Object.entries(TESTLAR)) {
    const vaqt = m[`http_req_duration{scenario:${kalit}}`];
    const xato = m[`http_req_failed{scenario:${kalit}}`];
    const soni = m[`http_reqs{scenario:${kalit}}`];
    const otdi = [vaqt, xato, soni].every(
      (x) => x && Object.values(x.thresholds).every((c) => c.ok)
    );
    if (!otdi) hammasi = false;

    matn += `\n${t.nom}\n`;
    if (vaqt && xato && soni) {
      matn += `  Jami so'rovlar:   ${soni.values.count} ta\n`;
      matn += `  Xatolar ulushi:   ${(xato.values.rate * 100).toFixed(2)} %\n`;
      matn += `  O'rtacha javob:   ${vaqt.values.avg.toFixed(2)} ms\n`;
      matn += `  95% so'rov:       ${vaqt.values['p(95)'].toFixed(2)} ms gacha\n`;
      matn += `  Eng sekin javob:  ${vaqt.values.max.toFixed(2)} ms\n`;
    }
    matn += `  Natija:           ${otdi ? "O'TDI" : "O'TMADI"}\n`;
  }

  matn += '\n------------------------------------------------------\n';
  matn += `Jami so'rovlar:      ${m.http_reqs.values.count} ta\n`;
  matn += `Umumiy xatolar:      ${(m.http_req_failed.values.rate * 100).toFixed(2)} %\n`;
  matn += `Olingan ma'lumot:    ${(m.data_received.values.count / 1e6).toFixed(1)} MB\n`;
  matn += `Umumiy vaqt:         ${(data.state.testRunDurationMs / 1000).toFixed(0)} soniya\n`;
  matn += `XULOSA: ${hammasi ? "Barcha testlar MUVAFFAQIYATLI o'tdi" : "Ayrim testlar O'TMADI"}\n`;
  matn += '======================================================\n';

  return { stdout: matn, 'natija.txt': matn };
}