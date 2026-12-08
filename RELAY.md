# Relay — independent automation prototypes

Built by Amir Kupzhassarov as a public portfolio exercise. Fictional data, no client launches or commercial results claimed.

Open `relay.html` directly or serve this directory with any static server. No build step or API key is needed. Three workspaces share a responsive interface and deterministic processing logic.

## Catalogue reconciliation

Match supplier SKUs to a store snapshot, validate prices and inventory, hold duplicate or unmatched rows, enforce a configurable price-change guardrail, export validated update payloads. Prices use integer cents. Missing supplier rows never silently remove existing items.

Try the sample: 9 decisions, 2 ready updates, 6 review items and 1 unchanged item. Tighten the guardrail to 0% to hold both price updates. Use Edit input to change or import JSON; original data is never overwritten.

## Payment event recovery

Simulated paid and full-refund events are validated and processed into a local ledger. Event IDs have payload fingerprints: a repeat is skipped, changed data under the same ID is held. A simulated temporary failure can be retried. A refund requires a matching paid order and amount.

Try the sample: 3 processed events, 1 duplicate, 1 temporary failure and 2 rejected events. Retry the temporary failure, then replay the original batch: no new orders are created. The ledger is in memory and resets on workspace change, reset or refresh. No payment provider is connected and no real webhook signature is verified.

## Enquiry routing

Validate enquiries, normalize emails, deduplicate a batch, route by service, qualify against a configurable budget threshold and prepare response drafts. No email is sent and no CRM is connected.

Try the sample: 3 qualified contacts, 1 nurture contact, 1 duplicate and 1 invalid email. Raise the budget threshold to 5000 to leave one qualified enquiry.

## Verification

Run `node --test relay.test.cjs`. Coverage includes exact amounts, guardrails, duplicate supplier rows, event replay, refunds, retry behaviour, payload conflicts, identifier safety, lead routing and immutable inputs.

Browser checks cover workflow execution, inspection dialogs, malformed input, result downloads, replay/retry and responsive layouts at 1440, 390 and 360 pixels. The public screenshot is from the actual interface.

## Production scope

A production engagement would separately define connectors, permissions, matching and routing rules, server validation, transactional storage, verified webhooks, retry policies, monitoring, deployment and data retention. Design and structure are adapted to the client's workflow. These demos do not provide production security or durability.

The public portfolio retains Objects and Canvas Desk as additional independent interface prototypes. Existing legacy URLs are preserved for previously shared links.
