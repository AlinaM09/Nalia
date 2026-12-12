# NALIA — Pre-collection operational handoff (draft; not authorization)
**Researcher-facing checklist. No real collection is enabled.** This document prepares actions, not signatures or approvals. The current Render service remains synthetic-only, and participant submissions, psychometric inputs and expert profiles in that service must be fictitious.

## A. Independent experts before participant recruitment
1. Distribute the blank local-only [item review form](../../nalia-expert-precollection.html) to independently qualified reviewers after applicable approval. Use the exact version and original stimuli. Assign private pseudonymous codes. Do not send answer keys or other reviewers' decisions.
2. Collect each completed CSV through an institution-approved private channel. Never commit completed evaluations to GitHub or upload real files to synthetic Render. The private offline CVI engine and adjudication script can combine these files.
3. Generate one private adjudication report per specialization using `python server/nalia_expert_adjudication.py --domain AMF --inputs /private/expert1.csv /private/expert2.csv /private/expert3.csv --output /private/adjudication-amf.json`. Substitute the approved paths/domain. The report counts proposed options, validates versions and complete ratings, and marks unanimous candidates or unresolved disagreements. It never sets a final answer or approval.
4. Adjudicate each option against evidence and original stimuli. Resolve ambiguity, record changes and repeat expert review when necessary. Only authorized human reviewers sign the final version and key. Keep the final key and digest in approved private storage. The existing candidate-demo schema is not a production authorization.
5. Freeze instrument/visual versions, score rule, consent and analysis plan as described in [release register](NALIA-research-release-register.md).

## B. Before main participant administration
- Obtain applicable institutional/ethics decision (including documented determination if exempt) for the pilot and main research, and confirm data protection responsibilities, access, retention, withdrawal and participant information.
- Recruit adult trainees voluntarily, separated from grading and teaching pressure. If minors are included, revise protocol and obtain applicable permissions before recruitment. Participant information must state the actual institution/controller, purpose, what is collected, actual storage/retention, risks/benefits, voluntary nature, withdrawal limits and approved contact channel; these cannot be invented from the code.
- Conduct the cognitive pilot under the approved procedure and freeze any resulting revisions; do not merge pilot with main data without a prespecified justification.
- Confirm target sample, clustering by class/center, method eligibility and analysis plan. Distinct independent confirmation sample is required if CFA follows exploratory model selection.
- Provision and verify a separately authorized real-data environment, including authentication, secure keys, data isolation, least privilege, backups, audit, retention/withdrawal and test-to-production migration. The existing synthetic environment deliberately rejects real-mode requests. No real-data switch is added here.

## C. Human sign-off record (private; blank)
| Decision | Evidence reference | Authorized role / decision / date |
|---|---|---|
| Expert review and adjudicated keys | | |
| Pilot authorization and outcomes | | |
| Final instrument and statistical plan freeze | | |
| Institutional/ethics decision and consent version | | |
| Data governance and real production environment acceptance | | |
| Main recruitment authorization | | |

Do not treat an unsigned row, successful software test, or user approval of infrastructure as ethics approval. Actual reliability, validity, feasibility and educational effectiveness are assessed from collected evidence, not from synthetic runs.

## D. Browser alternative to manual expert CSV processing
The standalone [local expert analysis](../../nalia-local-expert-analysis.html) accepts multiple original item-review CSV exports per specialization. It computes item relevance I-CVI, criterion-specific favorable proportions, modified kappa, complete-panel S-CVI/Ave and S-CVI/UA, proposed answer counts and a private report for human adjudication. It checks frozen version, duplicate evaluators/item pairs, completeness and justified visual NA. The browser does not submit data to a server and does not approve any key. Save the verified standalone HTML before importing data, use an authorized local device and private storage, and never distribute its completed reports publicly. The synthetic Render service remains synthetic-only; real expert review is subject to the applicable approval and approved private workflow. The new browser tool does not replace the human adjudication or participant-data psychometric analyses. Direct synthetic checks: 40/40 assertions across four domains passed; new browser/publication workflow must be checked separately.
