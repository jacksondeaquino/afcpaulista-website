---
name: Expo workflow health-check failure
description: The restart_workflow tool always fails with "didn't open port 26157" for Expo artifacts, even though the port binds within 1-2 seconds. The user must start Expo workflows manually from the Replit UI.
---

## The rule
Never spend more than one or two attempts fixing "didn't open port XXXXX" for Expo workflows via `restart_workflow`. The port DOES bind (proven by bash tests and log output), but the platform health-checker can't see it. This is an environment limitation, not a code bug.

**Why:** Port 26157 (or whichever port is assigned to an Expo artifact) is NOT listed in `.replit` [[ports]]. Expo artifacts use `router = "expo-domain"` which routes traffic via `$REPLIT_EXPO_DEV_DOMAIN`, not through the shared proxy. The platform's workflow health-checker appears to only be able to TCP-check ports that are registered in `.replit` [[ports]]. Since Expo ports aren't there, the check always fails.

**How to apply:**
- When building an Expo artifact, accept that `restart_workflow` will fail and note this to the user.
- The Replit UI's "Run" / workflow panel CAN start Expo workflows manually (different mechanism from the API tool).
- Do NOT spend time trying HTTP proxies, TCP proxies, different bind addresses, removing `ensurePreviewReachable`, etc. — none of these fix the root cause.
- DO verify the app code is correct by reading log output (Metro starts successfully, prints QR code URL) — that's all you can verify.
- The user can scan the QR code with Expo Go once they manually start the workflow.
