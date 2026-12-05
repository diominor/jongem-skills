#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { findGameDir, findSpec, isSlug, positionals } from './lib.mjs';

/**
 * Prints the JonGem upload-wizard fields for one game, from its game.json and spec.
 * The person who uploads copies these into the hub's upload form.
 */
const args = process.argv.slice(2);
const [slug] = positionals(args);
if (!isSlug(slug)) {
  console.error('Usage: node publish-draft.mjs <slug> [--dir <game folder>] [--spec <spec.md>]');
  process.exit(1);
}

let gameDir;
let manifest;
try {
  gameDir = findGameDir(slug, args);
  manifest = JSON.parse(readFileSync(join(gameDir, 'game.json'), 'utf8'));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

let fantasy = manifest.summary;
const specPath = findSpec(slug, gameDir, args);
if (specPath) {
  const match = readFileSync(specPath, 'utf8').match(/## Fantasy\n+([^\n#].+)/);
  if (match?.[1]) fantasy = match[1].trim();
}

const dist = join(relative(process.cwd(), gameDir) || '.', 'dist');
const lines = [
  `# 업로드 초안: ${manifest.title} (${manifest.slug})`,
  '',
  '아래를 JonGem 허브의 업로드 마법사에 옮긴다. 칸 이름과 고를 수 있는 값은 업로드 화면이 기준이다. 다르면 화면을 따른다.',
  '',
  '## 1. 기본 정보',
  `- 제목: ${manifest.title}`,
  `- 주소: ${manifest.slug} (한 번 정하면 바꿀 수 없다)`,
  `- 한 줄 소개: ${manifest.summary}`,
  `- 설명 첫 문장: ${fantasy}`,
  '- 장르 태그: 스펙에 맞는 것 1~3개를 업로드 화면의 목록에서 고른다.',
  '- 미리보기 영상: 9:16. 없으면 스크린샷.',
  '',
  '## 2. 기기와 조작',
  '- 조작: 터치, 마우스. Space가 포인터를 대신하면 키보드도 고른다.',
  '- 키: Space / 스펙의 Controls에 적은 동작',
  '- 조작 설명: 스펙의 Controls를 200자 안으로.',
  '- 화면: 세로. 최소 크기는 비운다. 무대가 9:16으로 줄어든다.',
  '- 창을 닫으면 진행이 사라져요: 게임이 JonGem.save를 쓰지 않으면 체크.',
  '- 광고·후원: 없음.',
  '- 사용한 AI 도구: 에이전트가 만들었으면 그 도구 이름. 사람이 직접 만들었으면 비운다.',
  '',
  '## 3. 파일과 점수판',
  `- 파일: 프로덕션 빌드가 만든 ${dist} 안의 내용을 zip으로. index.html이 맨 위.`,
  '- `<script src="/sdk/v1.js"></script>` 가 빌드 결과에 그대로 있어야 한다.',
  '- 점수 순위표: game.json과 같은 값. 폼의 칸 이름은 key, better, maxPerSecond다.',
  '',
];

for (const board of manifest.boards) {
  lines.push(
    [
      `  - key: ${board.id}`,
      `kind: ${board.kind}`,
      `better: ${board.direction}`,
      `min: ${board.min}`,
      `max: ${board.max}`,
      `maxPerSecond: ${board.perSecond}`,
      `replayable: ${board.replayable}`,
      'reset: monthly',
      `nameKo: ${board.name.ko}`,
      `nameEn: ${board.name.en}`,
      board.name.ja ? `nameJa: ${board.name.ja}` : 'nameJa: (비움)',
    ].join(', '),
  );
}

lines.push(
  '',
  '- 권리: 올리는 사람이 폼에서 라이선스를 고른다. 스펙의 서드파티 에셋이 "none"이면 크레딧은 비운다.',
  `- 올린 뒤: 보안 검사, 운영자 확인, 공개. 플레이 주소는 https://jongem-play.com/g/${slug}/index.html 이고 허브의 프레임이 연다.`,
  '- 미리보기의 SDK 테스트에서 ready, start, score, end가 보여야 한다.',
  '- 게임 안 이벤트(game_start, game_end, retry, result_card)는 프레임 메시지로만 나간다. 허브 통계에 잡힌다고 가정하지 않는다.',
  '',
);

console.log(lines.join('\n'));
