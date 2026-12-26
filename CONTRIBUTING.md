# Contributing

Start with a small, scoped issue. All tests should use synthetic text and mocked responses; no live API keys, private source, bulk automated execution or third-party target testing. Preserve the read-only, opt-in provider boundary.

```sh
npm test
node cli.mjs plan mock/demo --task "Design a unit test plan"
```

Describe actual test results and platform. Include any limitations and disclose AI assistance if used. New providers must have official documented endpoints and a bounded text-only response parser; do not add arbitrary endpoints, browser automation, or execution plugins.
