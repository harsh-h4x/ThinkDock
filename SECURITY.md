# Security and privacy

Report suspected defects privately through the repository's private vulnerability reporting feature if enabled; otherwise open a non-sensitive request for secure contact. Do not post actual secrets or customer source.

ThinkDock sends user-approved task text only to fixed official model endpoints or a trusted local Ollama service. It never runs generated code, discovers arbitrary files, uses browser sessions, runs shell commands or loads plugins. It is not an autonomous cyber tool. Review the entire input before consent. Provider keys are read only from environment, never included in prompts or stored; exact current key matches are redacted as a precaution, not a guarantee of sanitization.

No automatic retries. Outputs are untrusted and not proof of correctness or security. Do not execute model output or render it as unsanitized HTML. A local endpoint can itself be configured to route to a cloud provider; verify your model service's configuration and do not send private data without approval.

The browser desk only provides ordinary official-site links and explicit manual copy/paste. It does not observe, control, authenticate or scrape provider websites, and it does not store prompt text in local storage.
