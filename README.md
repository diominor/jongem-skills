# jongem-skills

[JonGem](https://jongem.com)에 올릴 오리지널 웹 미니 게임을 만드는 에이전트 스킬 모음입니다. Claude Code 플러그인 마켓플레이스 형식이라 어느 프로젝트에서든 설치해 쓸 수 있습니다.

> **English.** Agent skills for building original games for the [JonGem](https://jongem.com) hub, packaged as a Claude Code plugin marketplace. The `jongem-game` skill takes a one-sentence idea through spec, scaffold, implementation, phone-sized playtest, headless balance, juice, and an upload draft. It works in any repo: it uses your shared game kit when there is one, and otherwise scaffolds a self-contained starter. Install with `/plugin marketplace add diominor/jongem-skills`, then `/plugin install jongem-game@jongem-skills`. Other agents can copy `plugins/jongem-game/skills/jongem-game/` into their own skills folder.

## 무엇이 들어 있나

플러그인은 셋입니다.

- **`jongem-game`**: 아이디어 한 문장에서 업로드 초안까지. 아래 표가 이 플러그인입니다.
- **`jongem-sound`**: 말로 설명한 효과음과 칩튠 배경음악을 게임에 붙입니다. 소리는 코드로 합성하며 음원 파일이 없습니다. 라이브러리와 스킬은 [diominor/jongem-sound](https://github.com/diominor/jongem-sound)에 있고, `/plugin install jongem-sound@jongem-skills`로 설치합니다.
- **`jongem-pixel`**: 도트 스프라이트를 글자로 그려 캔버스에 올리고, 문서로 정리된 품질 기준에 맞춰 검사합니다. 이미지 파일이 없습니다. 라이브러리와 스킬은 [diominor/jongem-pixel](https://github.com/diominor/jongem-pixel)에 있고, `/plugin install jongem-pixel@jongem-skills`로 설치합니다.

| 구성 | 내용 |
| --- | --- |
| 스킬 `/jongem-game` | 아이디어 한 문장을 받아 스펙 → 스캐폴드 → 구현 → 플레이테스트 → 밸런스 → 주스 → 업로드 초안 순서로 진행합니다. 단계마다 통과 기준이 있습니다. 게임이 끝나면 회고 단계가 피드백을 다음 게임이 쓸 질문으로 남깁니다. |
| 참고 문서 | 플랫폼 규칙(점수 SDK, 프레임, 번들 제한), 독창성 기준, 모드별 명령, 게임마다 답하는 질문(`decisions.md`)과 앞선 게임의 답(`cases/`) |
| 템플릿 | 게임 스펙 양식, kit 없이 혼자 도는 게임 스타터(Vite + TypeScript + Canvas) |
| 스크립트 | 스캐폴드, 390×844 플레이테스트, 헤드리스 밸런스, 소스 검사, 업로드 초안 |
| 에이전트 | `playtester`, `balance-analyst`. 실행하고 보고만 하며 코드를 고치지 않습니다. |

JonGem 게임은 한 손으로 하는 9:16 세로 웹 게임이고, 정적 파일로 빌드해 허브의 업로드 화면에 올립니다. 페이지는 점수 SDK를 `<script src="/sdk/v1.js"></script>`로 불러오며, 플레이 출처에서는 이 경로가 `https://jongem-play.com/sdk/v1.js`입니다.

### 두 가지 모드

- **Kit 모드.** 저장소에 공용 게임 셸(`mountGame`을 내보내는 kit 패키지)과 자체 명령이 이미 있으면 그것을 씁니다.
- **단독 모드.** kit이 없으면 스킬에 든 스타터를 복사합니다. 셸(`src/shell.ts`)과 개발용 SDK 대역이 게임 폴더 안에 들어 있어 폴더 하나로 동작합니다. 공유 이미지와 주스 도우미는 없으므로, 스펙이 요구할 때만 게임 안에 짧게 씁니다.

## 설치

Claude Code 안에서:

```
/plugin marketplace add diominor/jongem-skills
/plugin install jongem-game@jongem-skills
```

터미널에서도 같습니다.

```bash
claude plugin marketplace add diominor/jongem-skills
claude plugin install jongem-game@jongem-skills
```

기본 설치 범위는 사용자 전체입니다. 한 저장소에만 두려면 `claude plugin install jongem-game@jongem-skills --scope project`를 씁니다.

설치한 뒤 새 세션을 열거나 `/reload-plugins`를 실행하고, 아이디어를 줍니다.

```
/jongem-game 한 손으로 램프를 켜는 타이밍 놀이
```

이름이 다른 스킬과 겹치면 `/jongem-game:jongem-game`으로 부릅니다.

### 필요한 것

- Node 22 이상. 패키지 매니저는 npm, pnpm, yarn, bun 어느 것이든 됩니다.
- 플레이테스트에는 Playwright용 Chromium이 필요합니다. 한 번만 `npx playwright install chromium`.

## 업데이트

```
/plugin marketplace update jongem-skills
/plugin update jongem-game@jongem-skills
```

터미널에서는 `claude plugin marketplace update jongem-skills` 다음에 `claude plugin update jongem-game@jongem-skills`입니다. 그 뒤 `/reload-plugins`를 실행하거나 세션을 새로 엽니다.

이 마켓플레이스는 자동 업데이트가 기본으로 꺼져 있습니다. `/plugin`의 Marketplaces 탭에서 켤 수 있습니다. 새 버전은 `plugin.json`의 `version`이 올라갈 때 배포됩니다.

지우려면 `/plugin uninstall jongem-game@jongem-skills`, 마켓플레이스까지 지우려면 `/plugin marketplace remove jongem-skills`입니다.

## 다른 에이전트에서 쓰기 (Cursor, Codex 등)

스킬 폴더는 플러그인 없이도 그대로 동작합니다. `SKILL.md`가 참고 문서, 템플릿, 스크립트를 상대 경로로 가리키므로 폴더째 복사하면 됩니다.

```bash
git clone https://github.com/diominor/jongem-skills
SKILL=jongem-skills/plugins/jongem-game/skills/jongem-game

cp -R "$SKILL" <프로젝트>/.cursor/skills/jongem-game     # Cursor
cp -R "$SKILL" <프로젝트>/.agents/skills/jongem-game     # Codex 등 .agents/skills를 읽는 도구
cp -R "$SKILL" <프로젝트>/.claude/skills/jongem-game     # 플러그인 없이 Claude Code
```

스킬 폴더 위치는 도구와 버전에 따라 다릅니다. 쓰는 도구의 문서에서 확인하세요. 스킬 기능이 없는 도구라면 에이전트에게 `SKILL.md`를 읽고 따르라고 하면 됩니다.

복사해서 쓸 때 달라지는 점:

- `SKILL.md`의 `${CLAUDE_SKILL_DIR}`는 Claude Code만 바꿔 줍니다. 다른 도구에서는 "이 파일이 있는 폴더"로 읽으라고 스킬에 적어 두었습니다.
- `playtester`, `balance-analyst` 에이전트는 플러그인에만 들어 있습니다. 복사본에서는 스크립트를 직접 돌리고 출력을 읽습니다.
- 업데이트는 폴더를 다시 복사하는 것입니다.

## 저장소 구조

```
.claude-plugin/marketplace.json          마켓플레이스 목록
plugins/jongem-game/
  .claude-plugin/plugin.json             플러그인 정보와 버전
  agents/                                playtester, balance-analyst
  skills/jongem-game/
    SKILL.md                             단계와 통과 기준
    phases/                              단계별 지침 8개
    reference/                           플랫폼 규칙, 독창성, 명령
    templates/                           스펙과 설계 양식, 게임 스타터
    scripts/                             new-game, playtest, balance, check-source, publish-draft
```

고친 뒤에는 검증합니다.

```bash
claude plugin validate . --strict
claude plugin validate plugins/jongem-game --strict
```

## 라이선스

[MIT](./LICENSE)
