# ThinkDock

<p align="center"><img src="assets/mark.svg" alt="ThinkDock three-model comparison mark" width="130"></p>

A dependency-free Node.js CLI for general software design, code review and test planning with explicitly selected OpenAI, DeepSeek, Claude, Gemini or local Ollama providers. This preview includes a deterministic offline mock that needs no credentials and does not call a model. No autonomous IDE or action execution.

## See the offline comparison

![Actual terminal replay: Node.js version, mock comparison, and 17 passing offline tests](assets/demo/terminal.gif)

[Static screenshot](assets/demo/terminal.png) · [Captured transcript and reproduction details](docs/OFFLINE_DEMO.md).

This is actual output from the deterministic mock mode on Linux. Both mock
responses are fixed demonstration text, not live AI model responses. No
credentials or network requests are needed for this demo.

## Why ThinkDock?

- Explicit provider/model selection; one model for planning/review, two independent responses for comparison.
- User-selected text only. No automatic repository traversal, shell execution, browser sessions, plugins, credential discovery or action loops.
- Official fixed API endpoints, per-request timeout, response-size limit, rate-limit handling without automatic retries.
- Plain Markdown or JSON proposals, with no execution or file changes by the model.
- Deterministic offline demo and tests.

Model comparisons are not a proof of correctness; disagreement is a useful review signal. ThinkDock asks for concise decision summaries and trade-offs, not hidden reasoning. API availability and pricing depend on the provider and your account. ChatGPT subscriptions do not necessarily include API credits.

## No-key browser desk

Open `web.html` from the downloaded source in your browser. No service API key or local Node runtime is required for this interface. Prepare a prompt, open ChatGPT, DeepSeek, Claude or Gemini through the official links, sign in and send it yourself, then paste the answers into the local side-by-side desk. Export a review report after checking the contents. The desk has no network requests, session access or automation; provider web quotas still apply. If you prefer actual automatic model calls without API keys, a trusted, installed local Ollama model is supported by the CLI. Model availability and hardware requirements vary.

## Optional CLI (Node.js 20+)

```sh
node cli.mjs --help
node cli.mjs plan mock/demo --task "Plan a weather dashboard with tests"
node cli.mjs compare mock/a mock/b --task "Design a CSV parser" --format json
npm test
npm run test:package
```

No dependencies need installation for the source checkout. The source and install smoke workflow passed on Windows, macOS and Linux with Node.js 22/24; the recorded demonstration itself is Linux only. The npm-format package is marked private to prevent accidental registry publication. There is no currently available tagged GitHub release or npm registry publication. See [npm package preview and offline installation](docs/NPM_PACKAGE.md) for packaging and consumer verification.

## Providers

| Provider selector | Credential | Endpoint |
| --- | --- | --- |
| `mock/demo` | None | No requests |
| `openai/MODEL` | OPENAI_API_KEY | Official OpenAI Chat Completions API |
| `deepseek/MODEL` | DEEPSEEK_API_KEY | Official DeepSeek API |
| `anthropic/MODEL` | ANTHROPIC_API_KEY | Official Anthropic Messages API |
| `gemini/MODEL` | GEMINI_API_KEY | Official Google Gemini API |
| `ollama/MODEL` | None | Trusted local Ollama at 127.0.0.1:11434 |

Replace MODEL with a supported model identifier available to your account. Ollama must already be running a model you trust locally; loopback alone does not prove inference is local. Do not use a cloud-routed model. Configure credentials securely in your own terminal environment; do not paste keys into the prompt or commit them.

Cloud and local-provider calls require explicit `--consent`: this sends the entire selected input to the specified model server and may incur cost. Only use authorized, non-sensitive material. For example:

```sh
node cli.mjs plan openai/MODEL --task "Design a unit test plan for a calculator" --consent
node cli.mjs review deepseek/MODEL --stdin --consent < ./reviewed-example.py
node cli.mjs compare openai/MODEL gemini/MODEL --task "Compare two test strategies" --consent --format json
```

The shell redirection is your choice; ThinkDock itself does not inspect paths. The compare mode sends the same task independently to each selected model, never forwards one model's result to the other, and does not choose a winner.

## Stability and limits

- 12,000 characters including the mode prompt; up to 48,000 stdin bytes.
- At most two requests per run, 30-second timeout per request (including response), 256 KiB response limit, max 1,024 requested output tokens where supported.
- Generated text is capped at 16,000 characters, terminal control characters are stripped, and exact active provider key matches are redacted. This is not a general secret detector.
- Errors do not expose raw provider payloads. No redirects, alternate endpoints, automatic retries or provider fallback.
- Exit status: 0 for successful proposals, 1 for provider failures, 2 for invalid arguments. No generated output is executed.

## Verification

Verification checks: offline core fixture tests, CLI mock smoke, and isolated installation of the packed npm artifact followed by installed-command smoke tests. Provider adapters are verified against documented request/response shapes and mocked fixtures, **not live authenticated model calls**. Review output and independently test all suggested changes before using them.

Documentation: [OpenAI](https://developers.openai.com/api/reference/resources/chat), [DeepSeek](https://api-docs.deepseek.com/api/create-chat-completion/), [Anthropic](https://platform.claude.com/docs/en/api/messages), [Gemini](https://ai.google.dev/api/generate-content), [Ollama](https://docs.ollama.com/api/chat).

MIT license. Development used AI assistance.

**Verification checked 29 December 2026:** [6/6 CI jobs passed](https://github.com/harsh-h4x/ThinkDock/actions/runs/52387466965) for Node.js 22/24 package tests on macOS, Windows and Linux (mock provider only). This records the tested revision, not a new production-readiness certification.
