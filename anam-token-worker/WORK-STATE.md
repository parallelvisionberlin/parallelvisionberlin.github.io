# Nina website credit purchases

December 5, 2026. Source baseline b9b3f811e2ba939c72af42a804c0d64e0d923099.

The Nina project homepage has a purchase control beside the account icon and beneath its hero invitation. Both the project and label homepage conversation windows expose the shared pack selector beneath the pre-call balance. The live countdown offers the same action. Selecting a pack during a call requires confirmation before the existing checkout can stop the session.

The existing authenticated Stripe flow verifies the returned session, reloads the wallet and offers Return to Nina. A signed-out visitor choosing a pack signs in and resumes the pack selector. The frontend submits the pack ID to the existing endpoint. See the Stripe section in README.md for fulfillment.

Relevant files are index.html, nina-project.html, css/nina-access.css and js/nina-access.js. Run scripts/test-nina-web-browser.py for mocked desktop and phone checks. Verify published assets separately at parallelvisionlabel.com/nina-project.html. No paid provider sessions or customer payments are needed for these checks.

## Automatic public music catalog, December 5, 2026

The release lookup and shared Anam catalog use the same verified public snapshot.
The homepage advertises the Markdown endpoint in its document head. Status is at
https://parallel-vision-anam-token.parallelvision.workers.dev/catalog/status and
the document is at https://parallel-vision-anam-token.parallelvision.workers.dev/catalog/public.

The existing five-minute Worker cron checks a D1 lease. Routine catalog checks
are due once daily at 06:00 Europe/Berlin (DST-aware); the actual start is on the
next existing cron tick. A changed projection must repeat on a later tick before
upload; indexing, validation and recovery retain their short retry intervals.
A daily read-only Anam audit checks for drift. The status endpoint exposes the
next due time. For an important release, existing D1 operators may set next=0
on row id=1 while control='run' and no active lease; this requests an early check
without changing the subsequent daily schedule. The HTML inputs are homepage roster, release cards and
listening room, plus allowlisted public profile and release sections. Add new
page layouts to src/public-catalog.js when richer extraction is needed.
External platform observations live in catalog/public-evidence.json with source
URLs. Verify new store claims editorially. Distinct platform release dates can
coexist. Same-channel disagreements and store dates alongside a label TBA are
reported. Historical credits and previously listed artists carry separate labels.

The job only manages its pinned December 4 baseline and its catalog filenames in
the shared folder. It downloads and checksums the initial recovery copy before
retiring it. Each candidate must be READY and return matching facts under its
own ID. Anam indexes a candidate in the live folder, so the two versions may
briefly overlap during verification. A failed candidate is removed, with its
hash blocked from fresh uploads. An uncertain upload is reconciled by filename.
Unrelated documents and private folders are outside the sync.

The state, previous document, pending candidate and lease use one dedicated
nina_public_catalog_sync row. Controls are available to existing D1 operators.
For an incident, set control='pause' and next=0 on row id=1 and wait for the lease
to expire. Review status and inventory before changing control. To restore the
previous saved version, set control='rollback', next=0 when no candidate or
retirement is pending. The next run uploads the saved bytes, verifies retrieval,
retires the replaced catalog and pauses. Set control='run', next=0 to resume.
For a rejected hash set control='retry', next=0 after fixing the cause.
For upload_outcome_unknown, first confirm with Anam that the deterministic file
was never accepted. Only then clear the pending intent with
`UPDATE nina_public_catalog_sync SET state=json_set(state,'$.pending',json('null')), control='run',next=0 WHERE id=1 AND control='pause' AND expires<=unixepoch()*1000`.
An existing matching file is adopted automatically. Never clear the active or
previous snapshot. A rollback to the manual file serves the verified Anam
document and reverts the website lookup to its original homepage fallback.

Local regression coverage uses the Worker HTML parser and synthetic Anam
responses. GitHub Actions runs the complete Worker suite and deploys main.
A successful Actions deploy alone does not establish a successful Anam cutover.
