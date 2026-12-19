---
status: proposed
date: 2026-12-18
deciders: [smk762]
supersedes: [6]
superseded-by: []
tags: [demo, privacy, recordings]
---

# 0018. The public curator sample omits photographs and biometric reads of real people

## Context and problem

[ADR 0006](0006-a-static-demo-export-replays-recordings.md) publishes the demo as a static export of recordings, and says recorded output is re-recorded with the scripts, never hand-edited. The curator sample's 2026-12-15 recording includes 14 photographs of identifiable athletes and the face clusters, age and gender reads and thumbnails curator derived from them. The provenance file said there was no consent. The files were still in `frontend/public/`, so the site served them. A disclaimer is not a reason to keep publishing that data.

Re-recording the synthetic rows alone needs a GPU and a running curator. Leaving the athlete rows in the bundle until that day keeps publishing them.

## Decision drivers

- Audit pack `pack-argus-studio-1c5b35104d`: the real-athlete subset's face clusters, age and gender reads and identifying thumbnails are not to ship without consent.
- ADR 0006's "never hand-edited" rule, which would otherwise keep the rows until a re-record.
- The synthetic frames are fictional and are the guard cases the page exists to show.

## Considered options

1. **Drop the real-person rows from the shipped recording, and stop the builder from fetching those photographs.** Chosen.
2. **Leave the files and rely on the provenance disclaimer.** Rejected: the data was still public.
3. **Wait for a GPU re-record of the synthetic set.** Rejected for the published bundle: the rows would stay up until a machine is free. A later re-record can replace this file; it must not add the photographs back.

## Decision

ADR 0006 stays in force except for the hand-edit sentence, which this record replaces. The rest is restated so it stays in force:

- The public demo is a static export that replays recordings. `npm run build:static` is a separate build. Pages render from bundled recordings, with `<RecordedDemoNote>`, never a spinner or "unreachable".
- Recordings follow `dev` HEAD. `frontend/schema/demo.json` and `demoRecordings.test.ts` keep a recording, its record and the wire pin in agreement.
- Recorded output is re-recorded with the scripts, never hand-edited, **except** the published curator sample: it omits the real-athlete photographs and every face cluster, age and gender read and thumbnail derived from them. The synthetic rows stay as the recorder wrote them. Scan-level counts that included the omitted rows are recomputed from the rows that remain. Pose diversity, which cannot be recomputed without those rows, stays the original measurement and `pose.stale` is true.
- `scripts/make_curator_sample.py` builds the synthetic set only. It does not fetch the photographs.
- The export's CSP, the deploy workflow and Bombadil-on-the-export are unchanged from ADR 0006.

## Consequences

- Good: the public demo no longer serves those photographs or their biometric reads.
- Bad: the shipped scan is no longer a byte-for-byte recording. A GPU re-record of the synthetic set can replace it.
- Bad: pose diversity on the sample is the full recording's number, marked stale.

## When to revisit

When a synthetic-only scan is re-recorded, replace `scan.json` with that recording and drop the hand-edit exception if nothing else needs it.

## Sources

- Audit pack `pack-argus-studio-1c5b35104d`.
- ADR 0006 (static export, recordings not hand-edited).
- `frontend/public/curator-sample/PROVENANCE.md`.
