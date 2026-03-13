# ShopTogether AI - Execution Plan (Codebase + Idea Submission Aligned)

## 1) Reality Check: What is already implemented

This is based on a full read of the current repository and the submitted PDF content.

### Working today
- React multi-page flow already exists: landing, catalog, product detail, try-on, video room routes.
- Node + Socket.io backend already runs video room signaling, group chat, shared wishlist sync, and voting.
- AI chatbot API endpoint `/api/chat` already exists with OpenAI call and fallback replies.
- Bilingual UI support exists (English/Hindi) using context + translation files.
- Product catalog with 30 mock products already exists.
- Product detail supports share-to-video flow using localStorage handoff.
- Mock price intelligence badges exist.

### Partially implemented
- Virtual try-on UI exists, but current implementation is heuristic canvas overlay.
- Shared product event exists in backend but is not fully wired from product pages into Socket event flow.
- Video/sidebar layout works, but responsive polish and structured component separation are still limited.

### Missing or risky
- `openai` package is not listed in `Website/package.json` (runtime risk on `/api/chat`).
- MediaPipe dependencies are not listed/used in current try-on implementation.
- No persistence layer (expected for hackathon MVP, but must be clearly called out as intentional).
- No authentication (also acceptable to skip, but should be positioned as Phase 2).

## 2) PDF-to-Code alignment summary

From the submitted PDF, your strongest promised value is:
- Social shopping + AI guidance
- Vernacular support
- Virtual try-on
- Return reduction + confidence for first-time shoppers

Current code already supports most of this story in MVP form. The biggest gap is proving "real AI CV try-on" and tightening demo reliability.

## 3) Updated completion estimate

- Core social shopping base: 75% done
- Inclusive AI experience: 65% done
- Try-on depth vs pitch promise: 35% done
- Overall hackathon prototype readiness: ~68%

## 4) 24-hour delivery plan (final)

## Phase A (Hour 0-3): Stability fixes first
- Add missing dependencies in `Website/package.json`: `openai`, `@mediapipe/face_mesh`, `@mediapipe/camera_utils`, `@mediapipe/drawing_utils`.
- Install and run a full local smoke test (`npm run dev`).
- Add `.env.example` with `OPENAI_API_KEY=` and fallback-mode note.
- Validate `/api/chat` in both English and Hindi.

Deliverable:
- No runtime crashes during chatbot demo.

## Phase B (Hour 3-8): Demo-critical feature hardening
- Improve chatbot prompt handling for Hindi transliteration and concise product recommendations.
- Add explicit "share product to room" trigger from product detail to live room event.
- Improve shared wishlist UX: show who voted, total participants, approval threshold label.
- Ensure 2-tab synchronization for all room events.

Deliverable:
- Reliable group decision flow in live demo.

## Phase C (Hour 8-14): Try-on credibility pass
- Integrate MediaPipe Face Mesh for lipstick landmarks (primary path).
- Keep current overlay as fallback if camera/landmarks fail.
- Add user-visible fallback state: "Demo mode enabled".
- Prepare backup assets (recorded clip + before/after images).

Deliverable:
- One dependable "wow" moment even under poor network/device conditions.

## Phase D (Hour 14-18): Inclusivity polish
- Refine Hindi labels for key CTAs and low-literacy friendliness.
- Add onboarding hints for first-time shoppers.
- Improve mobile responsiveness for landing, catalog, and product pages.

Deliverable:
- Strong "Inclusive Innovation" framing in both UI and narration.

## Phase E (Hour 18-22): Demo packaging
- Freeze data and scripts used in demo to avoid surprises.
- Rehearse 3 full end-to-end runs with fixed personas and prompts.
- Prepare one-click fallback route if OpenAI or try-on fails.

Deliverable:
- Repeatable 7-8 minute demo with backups.

## Phase F (Hour 22-24): Pitch finalization
- Finalize architecture slide with "Built vs Mocked vs Future" legend.
- Finalize impact slide tied to digital inclusion and return reduction.
- Final QA and dry run.

Deliverable:
- Judge-ready narrative + stable walkthrough.

## 5) Team split (parallel execution)

- Member A (Frontend): landing/copy polish, catalog/detail UX, responsive fixes.
- Member B (AI/Backend): `/api/chat` robustness, OpenAI fallback strategy, prompt quality.
- Member C (Video+Social): wishlist/voting sync hardening, share flow, session reliability.
- Member D (Try-On+Demo): MediaPipe integration, fallback media, live demo operations.

## 6) Build vs Mock boundaries (explicit)

Build fully:
- Chatbot EN/HI
- Product catalog + detail
- Video + chat + shared wishlist + voting

Build with graceful fallback:
- Virtual try-on

Mock intentionally:
- Price intelligence backend
- Authentication
- Database
- Full cloud deployment
- Furniture AR

## 7) Acceptance checklist before submission

- Chatbot responds in Hindi when prompted in Hindi/transliteration.
- Product recommendation includes product name + price + ID.
- Two participants can join same room and see synced wishlist/votes.
- Product can be shared from catalog/detail into room context.
- Try-on works live or automatically falls back to prepared demo mode.
- Demo flow runs end-to-end in <= 8 minutes.

## 8) Risk controls

- If OpenAI fails: use existing fallback responses and continue demo.
- If WebRTC is unstable: keep same-machine multi-tab backup.
- If try-on fails: use pre-recorded proof + static before/after.
- If time is short: prioritize chatbot > social voting > try-on polish.

## 9) Notes on strategic positioning

Use this framing consistently:
- "We are not just social shopping. We reduce anxiety for first-time digital buyers in Tier 2-3 India through language, trust, and group validation."
- This directly aligns with Inclusive Innovation and Social Impact judging criteria.
