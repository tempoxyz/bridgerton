---
"bridgerton": patch
---

Stop sending an `Idempotency-Key` header on PUT requests. Bridge refuses PUTs that carry one ("Unexpected Idempotency Key"), which broke `liquidation update` and the other update commands.
