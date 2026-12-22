// sample.js — README에 싣는 견종별 샘플 장면을 samples/<견종>.svg 로 만든다.
// 사용법: node sample.js
// 견종이 가진 모든 모션이 한 번씩 나오도록, 강아지의 하루처럼 이어지는 루틴 장면을 쓴다.
// 제자리 모션은 자체 애니메이션 주기(최대 5초)가 온전히 한 번 이상 보이도록 길게 두고,
// 이동 모션은 몸이 미끄러져 보이지 않도록 원래 이동 속도를 유지한다.
// 잠에서 깨어 천천히 몸을 풀고, 놀다가 지치면 다시 눕는 순서라 앞뒤 동작이 갑자기 튀지 않는다.
// 부품을 고친 뒤 다시 실행하면 된다.
const fs = require('fs');
const path = require('path');
const { composeScene } = require('./compose.js');

const seg = (motion, dur, fromX, toX = fromX, face) => ({
  motion,
  dur,
  from: { x: fromX, y: 0 },
  to: { x: toX, y: 0 },
  face,
});

// 끝의 rest와 같은 자리(340), 같은 방향(왼쪽)에서 잠들어 있어 루프가 이어질 때 몸이 뒤집히지 않는다.
// 깨어난 뒤 오른쪽으로 걸어 나갈 때 비로소 돌아선다.
const ROUTINE = [
  seg('sleep', 12, 340, 340, 'left'),
  seg('doze', 10, 340),
  seg('stretch', 8, 340),
  seg('shake', 8, 340),
  seg('walk', 9, 340, 560),
  seg('sniff', 8, 560, 660),
  seg('dig', 8, 660), // 닥스훈트에만 있는 모션
  seg('observe', 10, 660),
  seg('react', 8, 660),
  seg('bark', 8, 660),
  seg('playbow', 8, 660),
  seg('bounce', 6, 660),
  seg('play', 7, 660, 120),
  seg('lick', 8, 120),
  seg('run', 4, 120, 560),
  seg('walk', 6, 560, 340),
  seg('rest', 12, 340),
];

const out = path.join(__dirname, 'samples');
fs.mkdirSync(out, { recursive: true });
const breeds = fs
  .readdirSync(path.join(__dirname, 'parts'), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);
for (const breed of breeds) {
  const meta = JSON.parse(fs.readFileSync(path.join(__dirname, 'parts', breed, 'meta.json'), 'utf8'));
  // 견종에 없는 모션은 건너뛴다. 제자리 모션만 빠지므로 위치는 그대로 이어진다.
  const scene = ROUTINE.filter((s) => meta[s.motion]);
  const missing = Object.keys(meta).filter((m) => !scene.some((s) => s.motion === m));
  if (missing.length) console.warn(`[sample] ${breed}: 샘플에 없는 모션 ${missing.join(', ')}`);
  fs.writeFileSync(path.join(out, `${breed}.svg`), composeScene(scene, breed));
  const total = scene.reduce((t, s) => t + s.dur, 0);
  console.log(`samples/${breed}.svg (${scene.length}개 동작, ${total}초)`);
}
