# Figma Link Review

## Purpose and usage

This file is the sole downstream mapping authority for the frozen offline Figma dataset. Do not edit the immutable use-case files under `docs/01-inception/use-cases/` or the API contracts under `docs/01-inception/api-contracts/` to refresh design evidence.

On 2026-09-28, the researcher supplied this canonical file:

- File: `100ms UI Kit - Video Conferencing and Live Streaming UI Kit (Community)`
- File key: `lCvn1rB7IdRchqAuEatJJp`
- Researcher-supplied entry URL: `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=4732-52930&p=f&t=j36NZHD1FHTtsjeD-0`

The entry URL opens the `Hello World` page, but browser inspection of the same confirmed file exposed twelve child pages under `Live Streaming` and `Video Conferencing`. Each UC below is mapped to its **scoped section/frame node IDs** inside those verified pages rather than capturing full-page root nodes.

## Use-case and API coverage

| UC | Use case | Source UC | Primary page | Additional approved pages | Related APIs | Replacement URL |
|---|---|---|---|---|---|---|
| UC-001 | Review Join Preview and Permissions | `docs/01-inception/use-cases/uc-01-review-join-preview-and-permissions.md` | `6007:51245` | `6066:89728`, `6066:89006` | `NOT_APPLICABLE` (client-local) | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6007-51245` |
| UC-002 | Join a Session | `docs/01-inception/use-cases/uc-02-join-a-session.md` | `6007:57830` | `6007:57987`, `6007:57867`, `6007:87174` | `API-SESSION-JOIN`, `API-SESSION-STATE` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6007-57830` |
| UC-003 | Start a Live Stream | `docs/01-inception/use-cases/uc-03-start-a-live-stream.md` | `6007:87452` | `6007:87462`, `6007:87457`, `6007:87294`, `6007:51102` | `API-LIVE-STREAM-CONTROL`, `API-SESSION-STATE` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6007-87452` |
| UC-008 | View Session Participants | `docs/01-inception/use-cases/uc-08-view-session-participants.md` | `6007:58202` | `6007:58204`, `6007:58211`, `6007:58218` | `API-PARTICIPANT-LIST`, `API-SESSION-STATE` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6007-58202` |
| UC-009 | Send a Chat Message | `docs/01-inception/use-cases/uc-09-send-a-chat-message.md` | `6007:58172` | `6007:58181`, `6007:58174`, `6007:58188` | `API-CHAT-MESSAGE-CREATE`, `API-CHAT-MESSAGE-LIST` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6007-58172` |
| UC-010 | Send an Emoji Reaction | `docs/01-inception/use-cases/uc-10-send-an-emoji-reaction.md` | `6007:58039` | `6007:58047`, `6045:42131` | `API-REACTION-CREATE`, `API-SESSION-STATE` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6007-58039` |
| UC-014 | Change Session Layout | `docs/01-inception/use-cases/uc-14-change-session-layout.md` | `6007:96237` | `6007:96344`, `6007:96540`, `6007:96324`, `6007:77668`, `6007:77774`, `6007:77874`, `6007:78001`, `6007:87353`, `6007:87359`, `6007:58080` | `API-PREFERENCES-UPDATE`, `API-SESSION-STATE` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6007-96237` |

## Unique approved capture pages

Parent page provenance for the scoped section and frame IDs above. Capture tools should use the scoped section/frame node IDs above and below rather than capturing entire pages.

| Product | Page | Node ID | Replacement URL |
|---|---|---|---|
| Live Streaming | Desktop / Preview | `6007:49584` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6007-49584` |
| Live Streaming | Desktop / Features | `6007:86770` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6007-86770` |
| Live Streaming | Desktop / Layouts | `6007:96234` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6007-96234` |
| Live Streaming | Mobile / Preview | `6012:44409` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6012-44409` |
| Live Streaming | Mobile / Features | `6012:90506` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6012-90506` |
| Live Streaming | Mobile / Layouts | `6012:102740` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6012-102740` |
| Video Conferencing | Desktop / Preview | `6066:89727` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6066-89727` |
| Video Conferencing | Desktop / Features | `6007:55138` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6007-55138` |
| Video Conferencing | Desktop / Layouts | `6007:77656` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6007-77656` |
| Video Conferencing | Mobile / Preview | `6066:89005` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6066-89005` |
| Video Conferencing | Mobile / Features | `6012:52233` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6012-52233` |
| Video Conferencing | Mobile / Layouts | `6012:78022` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6012-78022` |

## UC-001 approved capture sections

These section IDs were verified from plugin metadata inside the approved Preview pages. UC-001 uses these bounded sections as its complete offline capture units instead of treating each zero-sized Page/Canvas as one renderable design node.

| Product | Section | Parent page | Node ID | Replacement URL |
|---|---|---|---|---|
| Live Streaming | Preview Flow - Broadcaster | Desktop / Preview `6007:49584` | `6007:51245` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6007-51245` |
| Video Conferencing | Preview Flow | Desktop / Preview `6066:89727` | `6066:89728` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6066-89728` |
| Video Conferencing | Preview Flow | Mobile / Preview `6066:89005` | `6066:89006` | `https://www.figma.com/design/lCvn1rB7IdRchqAuEatJJp/100ms-UI-Kit---Video-Conferencing-and-Live-Streaming-UI-Kit--Community-?node-id=6066-89006` |

## Dataset capture conditions

- All 7 current frozen UC files have one exact primary replacement mapping scoped to its bounded section/frame node IDs.
- The 8 API contracts are covered through the `Related APIs` mappings; UC-001 remains explicitly client-local.
- All approved pages were verified in the researcher-confirmed file through the visible Figma Pages sidebar.
- Capture must deduplicate exact file-key/node-ID pairs using the scoped nodes in `Use-case and API coverage` (and `UC-001 approved capture sections`).
- A node is complete only when every artifact in `resource/figma-design-dataset/CAPTURE-SPEC.md` exists and all checksums pass.
- Do not store cookies, OAuth tokens, credentials, or short-lived Figma asset URLs.
