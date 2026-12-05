# Publish draft

The game is uploaded as a hosted file through the hub's upload wizard. This skill prepares the bundle and the sheet. A person does the upload.

Kit mode: the repo's build and upload-draft commands. Standalone mode:

```bash
cd <game folder> && npm run build
node <skill-dir>/scripts/check-source.mjs <slug>
node <skill-dir>/scripts/publish-draft.mjs <slug>
```

`publish-draft` prints the wizard fields from `game.json` and the spec's fantasy line. Hand that sheet to the person who uploads. The wizard has three steps. Its labels can change, and the upload page wins where it differs from the sheet:

1. **기본 정보 (basics).** Title, slug (permanent), one-line tagline, a description whose first sentence is the fantasy, 1–3 genre tags from the form's list, optional 9:16 preview video.
2. **기기와 조작 (devices and controls).** Touch and mouse. Keyboard too, when Space mirrors the pointer. Key row `Space` and the action from the spec. Portrait. Leave minimum size empty, because the stage scales. Check "progress is lost on close" unless the game calls `JonGem.save`. No ads. AI tool: the agent that wrote it.
3. **파일과 보안 검사 (files and security scan).** A zip of the build output with `index.html` at the top. The SDK script stays `<script src="/sdk/v1.js"></script>`. Scoreboards copied from the draft (`key`, `kind`, `better`, `min`, `max`, `maxPerSecond`, `replayable`, `reset: monthly`). License chosen by the uploader. Credits empty when the spec says none.

Then the hub scans the bundle, a person approves it, and the game is public. The frame loads `https://jongem-play.com/g/<slug>/index.html`. On the creator preview, the SDK test panel must show `ready`, `start`, `score`, `end`.

Say in the handoff that in-game events are sent as frame messages only and may not appear in hub statistics. Details are in [../reference/platform.md](../reference/platform.md).

Before handing off: the playtest report's `prodHook` is `absent`, the source check is clean, and tests are green.
