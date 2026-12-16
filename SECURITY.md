# Security & Scientific Integrity Policy

## Reporting a Vulnerability or Formula Discrepancy

- **Security / Privacy Issues:** Email **support@factors16.com** with `[SECURITY]` in the subject line. Do not post exploit details in public issues before triage.
- **Psychometric Formula / Specification Discrepancies:** Open a GitHub Issue or email **support@factors16.com** with reproducible inputs and expected IEEE-754 outputs.

## Response Commitments

- Initial acknowledgement: within **48 hours**.
- Verified scoring-engine or psychometric-formula correction SLA: **7 calendar days**, synced across this repository and [factors16.com](https://factors16.com).

## Privacy Design of This SDK

- Both `sdk/ts` and `sdk/python` have **zero runtime dependencies** and make **zero network calls**.
- On [factors16.com](https://factors16.com), all 48-item Quick Studio and 163-item Research Mode scoring executes locally in the user's browser (`localStorage`), with no raw item answers transmitted to servers during the free assessment.
