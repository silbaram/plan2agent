# Plan2Agent (`p2a`)

**개발 작업을 짧은 체크리스트로 관리하는 에이전트 스킬 하나**

> English: [README.md](README.md)

Plan2Agent는 Claude Code, Codex, Gemini CLI용 스킬입니다. 설치할 CLI도, 설정 파일도 없습니다. 작업이 진행되는 동안에만 프로젝트에 `.plan2agent/work.md`와 임시 파일 폴더 `.plan2agent/artifacts/`가 생기고, 작업이 끝나면 둘 다 삭제됩니다. 정책이나 결정처럼 다음 작업에도 필요한 메모는 동의를 받아 `.plan2agent/notes.md`에 남깁니다.

## 동작 방식

1. "로그인 기능 추가해줘"처럼 개발 작업을 요청합니다.
2. 에이전트가 코드를 읽고 `.plan2agent/work.md`에 목표와 단계별 체크리스트를 씁니다. 요청이 애매하면 먼저 몇 가지를 묻습니다. 질문마다 선택지와, 각 선택지를 고르면 무엇이 바뀌는지를 함께 보여줍니다.
3. 목록을 보여주고 확인을 받을 때까지 다른 파일은 건드리지 않습니다.
4. 단계를 순서대로 개발하고, 한 단계가 끝날 때마다 바로 체크합니다. 그 사이에 만드는 테스트용 스크립트나 로그 같은 임시 파일은 git이 무시하는 `.plan2agent/artifacts/`에 둡니다.
5. 모든 단계가 체크되면 바뀐 내용과 `.plan2agent/artifacts/`에 든 파일을 요약하고 완료 확인을 받습니다. 남기고 싶은 임시 파일이 있으면 그때 말하면 됩니다. 남길 만한 메모도 제안하는데, 이 메모는 `.plan2agent/notes.md`에 쌓이고 다음 작업 전에 에이전트가 읽습니다. 확인하면 `work.md`와 임시 파일 폴더를 지우고, 다음 작업을 시작할 수 있습니다.

한두 단계짜리 작은 수정은 작업 파일 없이 바로 고칩니다. 큰 작업은 덩어리로 나눕니다. 체크리스트에는 지금 덩어리만 쓰고 나머지는 `## Next`에 적어 두었다가, 한 덩어리가 끝나면 다음 덩어리로 넘어갑니다.

중간에 세션이 끊겨도 다음 세션이 `.plan2agent/work.md`를 읽고 체크되지 않은 첫 단계부터 이어서 진행합니다.

```markdown
# 로그인 기능 추가

## 목표
- 이메일과 비밀번호로 로그인하고, 세션은 7일 동안 유지한다.

## 작업
- [x] 1. users 테이블과 비밀번호 해시 추가
- [x] 2. POST /login 엔드포인트 추가
- [ ] 3. 세션 미들웨어 추가
- [ ] 4. 로그인 실패 테스트 추가

## 메모
- 에러 응답은 기존 { code, message } 형식을 따른다.
```

## 설치

코딩 에이전트에게 저장소 주소를 주면 됩니다.

```text
이 프로젝트에 Plan2Agent를 설치해줘: https://github.com/silbaram/plan2agent
```

에이전트가 README를 읽고 아래 순서대로 설치합니다. 직접 따라 해도 됩니다.

### 설치 순서

1. 설치할 도구를 정합니다. 지금 실행 중인 도구와, 프로젝트에 폴더가 있는 도구(`.claude/`는 Claude Code, `.codex/`는 Codex, `.gemini/`는 Gemini CLI)가 대상입니다. Codex의 흔적이 `AGENTS.md`뿐이면 Codex를 쓰는지 사용자에게 묻습니다. 이 파일은 다른 도구도 읽기 때문입니다. 확실한 도구는 먼저 설치하고 나머지만 묻습니다.
2. 프로젝트 밖의 임시 폴더에 이 저장소를 clone합니다.

   ```bash
   git clone --depth 1 https://github.com/silbaram/plan2agent.git <임시-폴더>
   ```

3. 도구별로 아래 경로를 clone에서 프로젝트의 같은 경로로 복사합니다. 폴더가 없으면 만듭니다.

   | 도구 | 경로 |
   | --- | --- |
   | Claude Code | `.claude/skills/p2a/` |
   | Codex | `.agents/skills/p2a/` |
   | Gemini CLI | `.agents/skills/p2a/`, `.gemini/commands/p2a.toml` |

   `.agents/skills/p2a/`는 Codex와 Gemini CLI가 함께 씁니다. 이미 설치된 `p2a/` 스킬 폴더에 새 버전에는 없는 파일이 있으면, 그 목록을 보여주고 지울지 사용자에게 묻습니다.
4. 같은 경로에 내용이 다른 파일이 이미 있으면, 차이를 보여주고 덮어쓸지 사용자에게 묻습니다. 사용자가 자기 파일을 유지하면 그 파일은 두고 나머지만 설치한 뒤, 어떤 파일을 유지했는지 알려줍니다.
5. 프로젝트에 [1.x에서 옮겨오기](#1x에서-옮겨오기)에 나온 1.x 파일이 하나라도 있으면 사용자에게 알리고, 그 섹션대로 정리할지 묻습니다. 동의를 받은 뒤에만 지웁니다. 나머지 설치는 답을 기다리지 않고 진행합니다.
6. 임시 clone을 지웁니다. `.plan2agent/`는 만들지 않습니다. 작업을 시작할 때 스킬이 만듭니다.
7. 설치하거나 지운 파일을 알려주고, 새 스킬이 인식되도록 새 세션을 시작하라고 안내합니다.

나중에 같은 요청을 다시 하면 같은 방식으로 기존 설치를 최신 버전으로 바꿉니다.

에이전트 없이 `npx skills add silbaram/plan2agent`로도 스킬을 설치할 수 있습니다. 다만 Gemini CLI의 `/p2a` 명령은 추가되지 않고 1.x 파일도 정리되지 않습니다. 명령이 필요하면 이 저장소의 `.gemini/commands/p2a.toml`을 직접 복사합니다.

## 사용

평소처럼 개발 작업을 요청하면 에이전트가 `p2a` 스킬을 사용합니다. Claude Code와 Gemini CLI에서는 `/p2a <요청>`으로 직접 시작할 수도 있습니다.

큰 단계는 에이전트가 새 서브에이전트나 도구의 리뷰 기능에 목표 기준 리뷰를 맡길 수 있습니다.

## 1.x에서 옮겨오기

버전 2에서는 `p2a` CLI와 서브에이전트가 없어졌습니다. 1.x가 남긴 것은 이렇게 정리합니다.

1. `.plan2agent/work.json`이 있으면 1.x 작업이 아직 진행 중입니다. `p2a done`으로 끝내거나 `p2a done --abort`로 버립니다. 1.x CLI가 이미 없으면 이 파일을 지우는 것으로 작업을 버립니다.
2. 1.x가 설치한 파일을 지웁니다: `.plan2agent/config.json`, `p2a-next`·`p2a-work` 스킬 폴더, `.agents/agents/`·`.claude/agents/`·`.codex/agents/`·`.gemini/agents/` 안의 `p2a-implementer`·`p2a-reviewer` 파일, `.gemini/commands/p2a/`, `.claude/hooks/p2a-confine-workspace.mjs`, 그리고 `.claude/settings.json`에 `hooks.PreToolUse` 항목이 있으면 그 항목.
3. 1.x CLI를 전역으로 설치했다면 `npm uninstall -g plan2agent`를 실행합니다. 이 명령은 프로젝트가 아니라 컴퓨터 전체에 적용됩니다.

## 개발

스킬은 `.agents/skills/p2a/SKILL.md`에서만 수정합니다. `.claude/skills/p2a/`는 여기서 생성되는 사본이고, Gemini CLI의 `.gemini/commands/p2a.toml`도 `scripts/sync_cli_assets.mjs`가 만듭니다. Node.js 22 이상이 필요합니다.

```bash
npm run sync   # .claude/skills/와 .gemini/commands/ 재생성
npm test       # 생성된 파일이 최신인지, 남는 파일이 없는지 검사
```

## 라이선스

[MIT](LICENSE)
