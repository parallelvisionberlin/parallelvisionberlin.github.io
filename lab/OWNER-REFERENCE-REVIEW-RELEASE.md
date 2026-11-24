# Owner reference review: proposed release, 2026-11-24

Owner request: show recorded input photographs next to their generated result in Customer Activity, with recorded roles where available. Do not change generation, billing, customer gallery, retention or deletion.

## Proposed notice text (not published)

For generation troubleshooting, customer support and quality assurance, authorized PV LAB personnel may review relevant retained input images, generated outputs, prompts and generation settings when the applicable legal basis permits it. Access is restricted to the relevant job and logged. Review does not publish content, create a separate media archive, extend retention, or permit marketing or model training. Customers may exercise applicable data protection rights using the contact information in this notice.

The existing notice specifically excludes source uploads from internal review. Do not apply the proposed language retroactively to previously collected inputs. Review of historical uploads requires a separately established lawful basis consistent with that promise, e.g. an explicit, job-specific customer request/permission for troubleshooting. For prospective inputs, document the applicable legal basis, necessity, proportionality, and any additional safeguards for special-category data; give affected customers notice before expanding processing. Notice alone is not consent or proof of lawful basis. Obtain qualified privacy review before activation.

## Release checks

- Default deployment stays disabled. The draft feature flag is not a customer consent mechanism and must not be enabled globally for real customer uploads as implemented.
- Implement and test an actual server-side eligibility gate for each reviewed job, including historical uploads, and the customer notice/permission workflow before real activation.
- Preserve current server owner authorization, customer/job linkage, private storage, closed-account exclusion and audit fail-closed behavior.
- Add browser tests for actual thumbnails, close/page/session changes, missing files, historical formats, reference roles, and bounded requests.
- Verify latest exact-head CI, frontend and Worker publication independently. No customer-media reads or paid generation for testing; use synthetic fixtures.
- Existing output preview and separate promotional-abuse review remain unchanged.

## Evidence

Initial candidate 0fa7acfcb8f356c657796b30a9f177ab1804b2a8: new backend reference test passed in owner job 138463508606; promotions/owner security run 45399340366 passed. Owner suite: 41/46 passed, five failures report the unrelated soul2-maximum-identity-20261123 evidence length limit. Browser checks have not completed successfully. New role-label changes require fresh validation. No production changes or customer notification performed.

## 24 November follow-up

The actual privacy page is now edited on this branch, not published. The server requires both the feature flag and either the owner's own customer identity or an exact individually authorized customer/job pair in OWNER_REFERENCE_REVIEW_APPROVALS (JSON array of objects with customerId and jobId). Default is no access. A global feature flag cannot expose all customer inputs. The approval list is a temporary support mechanism; do not populate it without documented customer permission and a working withdrawal process. No real approvals or environment values were created. A self-service permission workflow and dedicated reference audit action are still outstanding. The revised policy and implementation need qualified review and exact-head CI before activation.