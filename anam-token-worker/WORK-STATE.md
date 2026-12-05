# Nina website credit purchases

December 5, 2026. Source baseline b9b3f811e2ba939c72af42a804c0d64e0d923099.

The Nina project homepage has a purchase control beside the account icon and beneath its hero invitation. Both the project and label homepage conversation windows expose the shared pack selector beneath the pre-call balance. The live countdown offers the same action. Selecting a pack during a call requires confirmation before the existing checkout can stop the session.

The existing authenticated Stripe flow verifies the returned session, reloads the wallet and offers Return to Nina. A signed-out visitor choosing a pack signs in and resumes the pack selector. The frontend submits the pack ID to the existing endpoint. See the Stripe section in README.md for fulfillment.

Relevant files are index.html, nina-project.html, css/nina-access.css and js/nina-access.js. Run scripts/test-nina-web-browser.py for mocked desktop and phone checks. Verify published assets separately at parallelvisionlabel.com/nina-project.html. No paid provider sessions or customer payments are needed for these checks.
