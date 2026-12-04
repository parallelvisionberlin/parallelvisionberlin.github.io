# Restricted reference quality review

Updated 24 November 2026. Owner-authorized prospective quality review.

## Approved behavior

Authorized personnel may occasionally review retained uploaded photographs and
references alongside generated results to assess quality and investigate defects.
The public policy states the purpose, restricted access, occasional nature,
legitimate-interest basis and data-subject rights. Current server access is owner-only.
The owner requested policy wording without a new deck notice or consent checkbox.
No claim is made about another product's access arrangements.

## Scope and necessity

Reference fidelity, wardrobe transfer and unwanted identity changes cannot always
be evaluated from the output and technical success code alone. Viewing the actual
reference with its result can establish the error. Use relevant examples and the
minimum required inputs. Start with output/settings where sufficient. Reviews
are occasional quality checks, rather than routine inspection of every upload.
Private portraits, third-party content and unpublished work carry confidentiality
risks. Owner authorization, job linkage, closed-account exclusion, authenticated
no-store delivery, logged access and unchanged retention limit that exposure.
The policy grants no marketing, training, publication or separate-archive use.
Requests to object/restrict processing use the existing privacy contact.
This operational assessment records the proposed safeguards and does not certify
compliance for every category of image or replace assessment of a specific request.

## Implementation

The Worker records `ownerQualityReview=20261124-restricted-qa-v1` on newly uploaded
original image objects only when the matching policy configuration is active.
Activation waits for the exact updated production privacy page. Existing objects
are never backfilled. Reusing an old upload cannot upgrade its access conditions.
Historical originals retain the earlier owner/self or exact customer/job approval.
Generated outputs already within quality review remain available.
`OWNER_REFERENCE_REVIEW_BLOCKED_CUSTOMERS` excludes listed accounts from input
review, including historical approvals. Invalid exclusion configuration fails closed.
No migrations, paid generations, customer messages or extra upload UI are required.

## Verification checkpoint

Focused upload, provenance, historical reuse, owner isolation, primary-image role,
closed-account and audit-failure tests pass locally. Customer/billing/Worker
regressions pass. Synthetic mobile/desktop browser and production release results
are recorded in the shared Owner work record. A synthetic browser fixture is
separate from observation in a real signed-in production account.
