# Incident report: vulnerable base image in the web container

| | |
|---|---|
| **Date** | 2026-12-24 |
| **Severity** | Medium. CRITICAL CVEs in the image, but nothing was deployed and no users were exposed |
| **Detected by** | CI image scan (Trivy), on the first push to GitHub |
| **Time to resolve** | About 20 minutes from first push to all checks passing |
| **Status** | Resolved |

## Summary

The first CI run on GitHub failed two security jobs. One failure was a broken pipeline setup. The other was real: the web app's container image contained HIGH and CRITICAL vulnerabilities, all with fixes available. They came from two places: outdated Alpine system packages in the nginx base image, and a vulnerable nginx version. Both were fixed, and nothing vulnerable was deployed, because the pipeline has no deploy step yet and the image is never published.

## Impact

- **Users:** none. SlotWise isn't deployed yet.
- **Delivery:** CI was red for about 20 minutes, which blocked the "green build" gate.
- **Potential impact if it had shipped:** the CRITICAL nginx CVEs affect the process that serves every request. The zlib and pcre2 CVEs included possible remote code execution.

## Timeline (IST)

| Time | Commit | Event |
|---|---|---|
| 11:40 | `d7b5425` | First push. CI runs: the web and contract jobs pass, **secret scan** and **image scan** fail. |
| 11:45 | | Diagnosis 1: the image scan failed during job set-up because `trivy-action@0.33.1` isn't a real tag. The secret scan failed with exit code 1, but a local `gitleaks` scan of the full history found **no leaks**. Cause: `gitleaks-action` fails on a repository's first push because there is no previous commit to compare against. |
| 11:47 | `672b148` | Fixed the Trivy tag, replaced `gitleaks-action` with the gitleaks CLI scanning full history, and updated all actions to Node 24 versions. **Secret scan goes green. The image scan now runs and fails on real findings.** |
| 11:50 | | Diagnosis 2: the CI log needs sign-in to read, so I reproduced locally by running Trivy against the base image. `nginx-unprivileged:1.29-alpine` had fixable HIGH and CRITICAL CVEs in zlib, pcre2, busybox, libtiff and others. Newer tags (`stable-alpine` and `alpine`) had 39 and 33 respectively, so changing the tag alone would not fix it. |
| 11:53 | `c5de235` | Added `apk upgrade --no-cache` in the serve stage, run as root and then switched back to uid 101. Moved to nginx 1.30. Added a weekly scheduled CI run. **Image scan still fails.** |
| 11:57 | `ed27967` | Changed the scan to report each finding as a GitHub annotation, so findings are visible on the commit without opening the log. |
| 11:58 | | Diagnosis 3: the annotations showed that every remaining finding was in the `nginx` package itself (1.30.6, fixed in 1.30.7). nginx comes from nginx.org's repository, so `apk upgrade` doesn't update it, and no published image ships 1.30.7 yet. A local scan showed mainline 1.31 is not affected. |
| 12:00 | `cf17a51` | Moved to `nginx-unprivileged:1.31-alpine`. **All four CI jobs green.** |

## Root causes

1. **Base images go stale.** A published image is a snapshot. Security fixes released for Alpine after the image was built aren't in it, and that was true even for the newest tags.
2. **Pinned to an affected nginx version.** The `1.29` tag was chosen when the project was set up, without checking it against current advisories.
3. **Pipeline set-up errors**, which hid the real problem for one run: a non-existent action version, and an action that can't handle a first push.

## What went well

- **The scan blocked the build.** CRITICAL findings failed the pipeline instead of being a warning that nobody reads.
- **Reproducing locally** with the same tool (Trivy) gave the full details when the CI log wasn't available.
- **A false alarm was ruled out quickly:** a local gitleaks scan showed the secret-scan failure wasn't a leak before any time was spent on it.

## What could be better

- The first diagnosis was slow because findings were only in the job log. That's now fixed, because findings are shown as annotations.
- Base image choice wasn't checked at set-up. A scan before the first commit would have caught it.

## Actions

| Action | Status |
|---|---|
| Patch Alpine packages at image build time (`apk upgrade`) | ✅ `c5de235` |
| Use nginx mainline 1.31 | ✅ `cf17a51` |
| Show scan findings as annotations on commits and PRs | ✅ `ed27967` |
| Re-run CI weekly so new CVEs are caught without a code change | ✅ `c5de235` |
| Use the gitleaks CLI over full history instead of the action | ✅ `672b148` |
| Turn on Dependabot for the Dockerfile, GitHub Actions and npm, so version bumps arrive as PRs | ✅ `.github/dependabot.yml` |
| When the deploy step is added, deploy only images that passed this scan (NFR-08) | Open, with decision 0003 |

## How this maps to the requirements

- **NFR-05 (Security):** dependency and image scans in CI. Worked as intended.
- **NFR-08 (Deployability):** a red build blocks the deploy. This will be enforced once deployment exists.
