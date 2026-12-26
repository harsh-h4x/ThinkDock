# Offline CLI demonstration

![Actual mock comparison and passing tests, rendered from captured terminal output](../assets/demo/terminal.png)

[Animated transcript replay](../assets/demo/terminal.gif) · [Captured stdout](../assets/demo/transcript.txt) · [Capture metadata](../assets/demo/capture.json).

ThinkDock 0.1.1, source revision `8f3526070eed91dcead833be9f5867bfec1af0ba`, was run with Node.js v24.24.0 on Linux x86_64. The selected input was a fictional software-design prompt. Only the deterministic `mock` provider was selected. Both results are intentionally identical fixed demonstration text; no external AI services, provider credentials, or user repositories were accessed. The offline test suite reported 17 tests passed and zero failures.

## Repeat it

From the downloaded repository source, with Node.js 20 or newer:

```sh
node --version
node cli.mjs compare mock/a mock/b --task "Design a CSV parser" --format markdown
node --test --test-reporter=tap
```

The recorded test step uses the TAP reporter, selecting only the three count
lines for readability. The PNG and GIF are rendered from captured command
output, with line wrapping and presentation timing; they are not a claim of
recording a GUI or actual model responses. This tests the command-line path and
offline fixtures, not authenticated provider availability or browser behavior.
Review model proposals before adopting them.
