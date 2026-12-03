# Final project submission / Závěrečné odevzdání

<!-- Filled in English. Paths are relative to the repository root. Everything below was checked against the
repository on branch `C12` (commit `957877c`) on 2026-12-03; anything not found there is marked as such. -->

## 1. Identification / Identifikace

- **Project / reservation domain:** Cinema Seat Reservation. The reserved resource is an individual seat of one
  screening; one reservation holds 1..N seats (`README.md`, "The domain in one screen"; ADR-001 in
  `docs/architecture-and-decisions.md`).
- **Team / exercise group:** **TODO (simon):** the exercise group / slot is not recorded anywhere in the repository.
- **Members (name, student ID):** Jan Procházka (PRO0387), Jiří Ševeček (SEV0181), Šimon Adámek (ADA0306),
  Stanislav Urban (URB0283), as listed in `README.md` (header table). **TODO (simon):** confirm the list is current.
- **Repository URL:** team repository https://github.com/SerpentSide/SWI_Projekt (`main` = `dd06e8a`, merge of
  PR #16, C08/C09). C10–C12 work and this file live in the fork https://github.com/SimonAdamek/SWI_Projekt.
- **Final submitted commit/tag:** **TODO (simon):** no tag exists in the fork (`git ls-remote --tags` is empty).
  At the time of writing the newest content is: branch `C1011` @ `a1a84a3` (C10 + C11, fork PR #2, open),
  branch `C12` @ `957877c` (C12 simulation, fork PR #3, open), and this file on top of `957877c`. None of these is
  merged into `SerpentSide/SWI_Projekt` `main` yet. Product code last changed in `2cac974` (C10 application log);
  C11 and C12 commits change docs/evidence only. Record the final commit/tag and any difference from the ZIP here.
- **Build, run, test instructions:** `README.md`, sections "Running what exists today", "One command: build and
  test (C09)" (`./scripts/check.sh`) and "Clean checkout". Windows: `start.ps1`.
- **Test data/configuration instructions:** `README.md`, "Clean checkout" (first start seeds `cinema.sqlite3` from
  `src/cinema/seed.sql` + `src/cinema/seed.py`; `CINEMA_DB`, `CINEMA_LOG_LEVEL`) and "Demo accounts" table.
  Validation fixture: `docs/evidence/c11/c11_fixture.py`, read-back: `docs/evidence/c11/c11_readback.py`
  (usage in `docs/evidence-and-evolution.md`, "C11 - Plán validace" → "Společné informace").
  Automated tests need no data setup: each test uses a fresh SQLite file in pytest's `tmp_path`.

## 2. Product status / Stav produktu

Verified = covered by automated tests that pass. Re-run for this file on `957877c`: `python -m pytest -q` →
**112 passed** (Python 3.13.18, Linux). "UI" means the React frontend in `src/frontend/`.

| Function / rule | Specified | Designed | Implemented | Verified | Evidence or known gap |
|---|---|---|---|---|---|
| Create Reservation (OP-01) | YES | YES | YES (API + UI) | YES | Spec `docs/operations-specification.md` OP-01; `reservations.create`; `POST /reservations`; tests `tests/test_c02_operations.py::TestCreate`, `tests/test_api.py::test_walking_skeleton`, `test_taken_seat_is_409`, `test_orphan_seat_is_422`. In the UI, create and confirm are one button ("Rezervovat") in `src/frontend/src/components/seating/seat-map-modal.tsx`. |
| Check Availability (OP-02) | YES | YES | YES (API + UI seat map) | YES | OP-02; `src/cinema/availability.py::occupied_seat_ids`; `GET /screenings/{id}/availability`; `TestAvailability`. |
| Confirm Reservation (OP-03) | YES | YES | YES (API + UI) | YES | OP-03 incl. v0.2 variant and v0.3 start guard; `lifecycle.plan` + `reservations.transition`/`confirm`; `TestConfirm`, `TestConfirmNeedingApproval`, `tests/test_lifecycle.py`, `tests/test_c05_transition.py`, `tests/test_double_booking_spike.py`. |
| Cancel Reservation (OP-04) | YES | YES | **PARTLY** | YES (API) | OP-04, BR-03; `POST /reservations/{id}/cancel`; `TestCancel`, `TestCancelPending`. **Gap: the UI has no cancel action**; cancel works only through the API / Swagger UI. **Gap: no owner check** — any logged-in user can cancel (or confirm) someone else's reservation. |
| Approval workflow (C02 v0.2, OP-05) + 30-min limit (v0.4, CR-C08) | YES | YES (ADR-009) | **PARTLY** | YES (API) | OP-05; `POST /reservations/{id}/decision` (roles `BOX_OFFICE`/`ADMIN`, `src/cinema/roles.py`); `TestApprove`, `tests/test_c09_pending_limit.py` (TC-C09-01..07). **Gap: no box-office UI** — decisions only via Swagger UI/API. VIP row J is not marked in the UI seat map before reserving. Nobody is notified when a pending request expires. Team sign-off of spec v0.3 and v0.4 is still unticked in `docs/diagrams.md` (top of file). |
| Business rules BR-01..BR-04 | YES | YES | YES | YES | `docs/operations-specification.md` "Shared Business Rules / Invariants". BR-02 enforced by the partial unique index `uq_confirmed_seat_per_screening` in `src/cinema/schema.sql` (ADR-004), shown by `tests/test_double_booking_spike.py` and `test_api.py::test_double_confirm_is_409`. BR-04 no-orphan rule: `availability.orphaned_row` (ADR-006). **Known gap:** BR-04 is checked at create only, so a cancel can leave an isolated free seat (`docs/evidence-and-evolution.md`, "Before C06" → "Verification run"). |
| Authentication / login | **NO** (out of scope) | NO | **NO** | — | **There are no passwords.** `POST /auth/login` takes an e-mail only and creates a `VIEWER` on first login (`src/cinema/main.py`, `login`). The UI login page shows a "Heslo" (password) field that is **sent but never checked** (`src/frontend/src/pages/login-page.tsx`). The role comes from the `X-User-Id` header, which is trusted as sent, so anyone can act as any user, including box office/admin. |
| Notifications | YES (as a boundary) | YES | **PARTLY** | YES | `NotificationService` in `src/cinema/notifications.py`; browser notifications only (DB table + frontend polling); `tests/test_notifications.py`. **No e-mail or SMS is sent** — the e-mail provider foreseen in the Project Frame and `docs/review.html` was never implemented. A notification lost by a crash between commit and notify is not retried (C03/C05 risk). |
| List of a user's reservations | NO (not in OP-01..05) | NO | **PARTLY** | **NO** | Backend endpoint `GET /users/{id}/reservations` (`reservations.list_for_user`) exists but has no dedicated test, and **the UI has no "my reservations" page**: after reserving, the user sees only a short message, with no reservation number and no way to find the reservation again. |
| Operations: application log, health check (C10) | n/a | YES | **PARTLY** | YES | `src/cinema/applog.py`, `tests/test_c10_logging.py` (4 tests; on branch `C1011`, not on team `main`). **Gap: `GET /health` returns `ok` while the database is unavailable** (liveness only; found in C10, not fixed). |

## 3. Declared completed functionality / Deklarovaná dokončená funkcionalita

- **Selected functionality:** **Confirm Reservation (OP-03)**, reached from Create (OP-01), including the v0.2
  approval variant and the shared invariant BR-02 (no seat confirmed twice). This is the thread we followed through
  C03 (Part A AS-IS trace + architecture of Confirm), C05 (Detailed Design of the Reservation lifecycle) and the
  C07/C08 technical review.
- **User goal, scope and success outcome:** A viewer picks a screening and seats in the web UI and gets them
  actually secured: the reservation ends `CONFIRMED` (or `PENDING_APPROVAL` for VIP row J, decided by the box office
  within 30 minutes), its seats read occupied, and no seat is ever `CONFIRMED` for two reservations, also under
  concurrent confirms. Out of scope: payment, tickets, e-mail confirmation, cancel from the UI, real authentication.
- **Relevant scenario IDs:** OP-03 "Main success scenario", "Variant (v0.2) — a seat requires approval",
  "Alternative / failure outcomes" (unknown id 404; not-DRAFT 409; hold expired 409; screening started 409 (v0.3);
  BR-02 index conflict 409; notification failure still 200) in `docs/operations-specification.md`; OP-01 main
  scenario; BR-02; C05 decision-table rows #1–#17 (`docs/architecture-and-decisions.md`, C05 §4.2); CR-C08 AC-01..AC-05.

| Existing artifact / claim | Exact path + locator (section, ID, diagram, class, method, test) |
|---|---|
| Requirements, scenarios and acceptance conditions | `docs/operations-specification.md` OP-03 (+ OP-01, OP-05), "Shared Business Rules / Invariants" BR-01..BR-04, baseline v0.4; acceptance-gate check `docs/c02-review.md` "OP-03 — Confirm Reservation"; CR-C08 AC-01..AC-05 in `docs/intent-and-change.md` "C08 / CR-C08 … Controlled Change Card" |
| Use case, activity and state views; business rules/invariants | `docs/diagrams.md` §1 Use cases, §2 Reservation lifecycle (state diagram, v0.4), §3 "OP-03 Confirm Reservation (v0.2: two outcomes)" activity, §4 Consistency check; Project Frame `docs/intent-and-change.md` "Definition of occupied", "Common business rule", "Domain-specific business rule" |
| Architecture (ownership, interfaces, static/runtime view), relevant ADR | `docs/c03-architecture.md` B drivers, D/E alternatives, F decision, G1 context, G2 static, G3 ownership of transitions, G4 runtime; ADR-004 (DB constraint) and ADR-008 (Reservation Management owns every state change) in `docs/architecture-and-decisions.md`; enforced by `tests/test_architecture.py` |
| Design sequence and class diagram | `docs/c03-architecture.md` H1 "Design sequence — Confirm Reservation, with BR-02 conflict", H2 "Design class diagram (focused)"; C05 §3.4 "Focused structural view" and §4.3 "Detailed sequence — approve loses the BR-02 race" in `docs/architecture-and-decisions.md` |
| Detailed design (unit, contract, significant logic and branches) | `docs/architecture-and-decisions.md` "C05 — Detailed Design": §1 unit "Reservation lifecycle", §2 responsibilities R1–R7, §3.3 contract of `plan` / `transition`, §4.2 decision table; ADR-003 (lazy expiry), ADR-009 (stored `pending_until`) |
| Actual implementation and persistent state handling | `src/cinema/lifecycle.py` (`TRANSITIONS`, `effective_state`, `plan`); `src/cinema/reservations.py` (`create`, `transition`, `confirm`, `_change_state`, `_guard_br02`); `src/cinema/db.py` (`write_tx` = `BEGIN IMMEDIATE`, `add_pending_until`); `src/cinema/schema.sql` (`reservations`, `reservation_seats`, index `uq_confirmed_seat_per_screening`); HTTP mapping `src/cinema/main.py` `POST /reservations/{id}/confirm`; UI `src/frontend/src/components/seating/seat-map-modal.tsx` |
| Verification cases (positive + relevant negative/boundary) | `tests/test_c02_operations.py::TestConfirm` (incl. `test_live_draft_at_the_start_instant_is_409`), `::TestConfirmNeedingApproval`; `tests/test_lifecycle.py` (`test_plan_allows_exactly_the_edges_of_the_state_diagram` — 1280 combinations, `test_effective_state_boundaries_are_half_open`, `test_confirm_of_a_live_draft_after_the_start_is_refused_by_the_start_guard`); `tests/test_c05_transition.py` (`test_approve_that_loses_br02_changes_nothing`, `test_refused_command_leaves_the_reservation_untouched`); `tests/test_double_booking_spike.py` (both tests); `tests/test_api.py::test_double_confirm_is_409`; `tests/test_c09_pending_limit.py` TC-C09-01..07 |
| Executed test results / oracle / tested version | C05: `docs/evidence-and-evolution.md` "C05 DD Verification Evidence"; v0.3: "Before C06" → "Verification run" (86 passed); C09 table in "C09 - Integration, CI and Release Record" (108 passed on `5984d13`, log `docs/evidence/c09/check-clean-clone-5984d13.log`, red-first `docs/evidence/c09/red-first-before-3b8f4bf.txt`, mutation check `docs/evidence/c09/mutation-check.txt`); C10: 112 passed; re-run for this file on `957877c`: 112 passed |
| Related findings, changes and relevant operational/validation evidence | Finding "confirm after screening start" → spec v0.3 ("Before C06"); CR-C08 change (C08 Change Card, ADR-009, C09 record); C10 rows "Successful confirmation", "Conflict rejected", "Confirm-time overlap", "Technical failure and recovery" in "C10 - Operations and logs record" (`docs/evidence/c10/trials.txt`, `server.log`); C12 **simulation only** (`docs/evidence/c12/simulace-sim-p1/`, see §4) |

- **Known limitations / unverified claims within this scope:**
  - No authentication: the caller is whoever the `X-User-Id` header says; no owner check on confirm/cancel.
  - The success message in the UI is the only confirmation the viewer gets: no reservation number, no e-mail, no
    "my reservations" page, no cancel in the UI.
  - In the UI a VIP (row J) reservation ends as a pending request; the seat map does not mark row J beforehand.
    Whether real users can tell "pending" from "confirmed" has **not** been validated with a real person.
  - The exact-instant race between approve and expiry is argued (one transaction, one `at`) but not tested
    (C09 table, row "Approve vs expiry race"). A failure during COMMIT was not injected (C10 "Not run / limits").
  - The C01 spike measured two concurrent confirms; a real on-sale burst (selected future pressure) is unmeasured.

## 4. Index of existing deliverables / Index existujících výstupů

| Assignment | Existing artifact locations, version / evidence / gap |
|---|---|
| C01 — Project Frame, review, engineering spike, walking skeleton | Project Frame: `docs/intent-and-change.md` (sections "Reservation domain" … "Selected future pressure"); change + review loop: same file, "C01 change and review loop" (author S. Urban, reviewer Š. Adámek, branch `c01-project-frame-and-spike`); spike: `docs/evidence-and-evolution.md` "C01 Engineering Spike" + `tests/test_double_booking_spike.py`; walking skeleton: `README.md` "CP1 walking skeleton" + `tests/test_api.py::test_walking_skeleton`; ADR-001..ADR-007 in `docs/architecture-and-decisions.md`; team review page `docs/review.html` (Czech). |
| C02 — Specification v0.1/v0.2, approval change, behavior verification | Spec `docs/operations-specification.md` (OP-01..OP-05, BR-01..BR-04; now baseline v0.4, v0.1/v0.2 visible as marked text and in git history); acceptance gate `docs/c02-review.md`; diagrams `docs/diagrams.md`; change impact `docs/c02-change-impact.md`; evidence `docs/evidence-and-evolution.md` "Evidence C02: specification → running application"; tests `tests/test_c02_operations.py`. v0.1/v0.2 sign-off 4/4 recorded; **v0.3 and v0.4 sign-off boxes in `docs/diagrams.md` are unticked**. |
| C03–C04 — AS-IS, architecture, decisions, design, implementation/conformance | AS-IS: `docs/architecture-and-decisions.md` "C03 — Part A" (A1–A8) + `docs/trace_confirm.py`; architecture: `docs/c03-architecture.md` (B–J), ADR-008; conformance test `tests/test_architecture.py`; evidence `docs/evidence-and-evolution.md` "C03 — Architecture Evidence". **C04: no artifact** — not assigned in our run of the course, explained in `docs/evidence-and-evolution.md` "C04 — no artifact: the assignment was not given". |
| C05 — Detailed design, derived tests, execution and DD/code consistency | DD: `docs/architecture-and-decisions.md` "C05 — Detailed Design" §1–§4.3; tests `tests/test_lifecycle.py`, `tests/test_c05_transition.py`; evidence `docs/evidence-and-evolution.md` "C05 DD Verification Evidence" (derived tests, executed tests, design ↔ implementation mismatch, resolution, remaining design risk, commit/tag). |
| C06 — Assessment of another team, received findings and owner disposition | Only our own pre-assessment is in the repo: `docs/evidence-and-evolution.md` "Before C06: our own pre-assessment and Specification Baseline v0.3" (8 mismatches + v0.3 change, each red-first). **Not found in repo:** our assessment of another team, the findings we received, and our owner disposition of them. **TODO (simon):** add them or state where they were submitted. |
| C07/C08 (CP1) — A Technical Review, B Risks, C Six-slide Status Report | **Not in the repository.** Prepared outside it (project files, baseline `afd8a17`): A + C presenter notes `C08_presentation_notes.md`, B risk register R-01..R-06 `B_risk_assessment.md`, deck `SWI_C08_Project_Status.pptx`. The notes say B was meant to be pasted into `docs/evidence-and-evolution.md` and tag `c08-status` created; neither happened (no `R-0x` register in docs, no tags). **TODO (simon):** commit these files (e.g. under `docs/c08/`) or state where they were submitted. The repo only references R-01 in the C09 record. |
| C08 — Controlled Change, baseline tests, impact/options and decision | Change Card CR-C08: `docs/intent-and-change.md` "C08 / CR-C08 Pending approval limit — Controlled Change Card" (AC-01..AC-05, options, ACCEPT option A); ADR-009; before baseline `3b8f4bf` (97 passed) and TC-C08-01/02: `docs/evidence-and-evolution.md` "C08 - Before baseline and TC-C08-01/02"; tests `tests/test_c09_pending_limit.py -k tc_c08`. |
| C09 — Change outcome, review, integration/regression, build/CI, clean checkout, release | `docs/evidence-and-evolution.md` "C09 - Integration, CI and Release Record"; raw logs `docs/evidence/c09/`; build `scripts/check.sh`, CI `.github/workflows/ci.yml`; code `5984d13` + fix `46bd523`, merged as `dd06e8a` (PR #16). Decision there: **CONDITIONAL**. Still **PLACEHOLDER** in the record: peer review of the diff, independent clean checkout by a second member, URL/result of the CI re-run after the first run failed (TC-C09-07 on older SQLite, fixed in `46bd523`). |
| C10 — Four operational situations, observed outcomes and logs | `docs/evidence-and-evolution.md` "C10 - Operations and logs record" (success, conflict, confirm-time overlap, DB outage + recovery, restart incl. SIGKILL); `docs/evidence/c10/` (`trials.txt`, `server.log`, scripts); log code `src/cinema/applog.py`, `tests/test_c10_logging.py`. On branch `C1011`, commit `2cac974` (fork PR #2, not merged). Finding not fixed: `/health` says `ok` while the DB is down. Not run: COMMIT-time failure, Windows. |
| C11 — All four validation plans A–D | `docs/evidence-and-evolution.md` "C11 - Plán validace" (Czech): common info, A observed tasks, B interview, C scenario acceptance, D pilot, "Před C12"; scripts `docs/evidence/c11/c11_fixture.py`, `c11_readback.py`. Commit `a1a84a3` on `C1011` (fork PR #2). All result forms are `NOT RUN` by design. |
| C12 — Executed validation, findings and conclusion | **The real C12 validation with a participant outside the team has NOT been executed.** What exists is a **SIMULATION** (dry run) labelled SIMULACE: `docs/evidence/c12/simulace-sim-p1/SIMULACE_C12_SIM-P1.md` and `C12_zaznam_pozorovatele_SIMULACE.md` (commits `2ab06ae`, `957877c`, branch `C12`, fork PR #3). Participant SIM-P1 is fictional; their words, hesitation and durations were written by the team with AI help as a prediction. Real parts: the app run, fixture, UI steps driven by a script (`sim_ui_driver.js`), API responses and read-backs (`01_…`–`06_…` logs, `screenshots/`). It must not be read as validation evidence; its use is a list of predicted problems for the real session. The C11 forms stay `NOT RUN`. |

## 5. Final engineering conclusion / Závěrečné technické zhodnocení

- **What can actually be delivered and demonstrated?** A locally run web app + HTTP API where a viewer logs in
  by e-mail, browses movies and screenings, sees the seat map and reserves seats in one click (create + confirm);
  VIP seats go to a pending request that the box office approves/rejects via the API within 30 minutes; seats are
  never confirmed twice; the no-orphan rule is enforced. Evidence: 112 passing tests through a real SQLite file
  (§3 table), the C01 spike, the C09 clean-clone run and mutation check, and the C10 real-server trials.
- **Most important engineering decision and its trade-off:** ADR-004 + ADR-008 (`docs/architecture-and-decisions.md`):
  BR-02 is guaranteed by a partial unique index in the database, and one module (`reservations.py`) owns every state
  change. Trade-off: correctness under concurrency rests on SQLite (single write lock, `BEGIN IMMEDIATE`), which
  serialises all writes and ties the product to one database file/process; scaling or another database would need
  the argument redone. Second-ranked: ADR-003/ADR-009 lazy expiry — no background job, but expiry is invisible in
  stored data and nobody is notified when a hold or a pending request runs out.
- **What is still incomplete, failed, blocked or not verified?**
  - **No passwords / no real authentication**; the UI password field is not checked; `X-User-Id` is trusted.
    Risk: anyone can act as any user, including box office and admin. Not deployable outside a demo.
  - **No owner check** on confirm/cancel.
  - **No e-mail (or SMS) notifications**; only in-browser notifications while the page is open.
  - **No list of the user's own reservations in the UI**, no reservation number shown, **no cancel in the UI**,
    **no box-office UI** (approve/reject only via Swagger UI, which also needs internet for its CDN assets).
  - `/health` reports `ok` with the database down; backend dependencies are not pinned (only `pytest`);
    BR-04 can be broken by a cancel; lost notification after a crash is not retried.
  - Process gaps: C09 peer review, independent clean checkout and green CI re-run are not recorded; spec v0.3/v0.4
    sign-offs unticked; C06 findings and C07/C08 CP1 deliverables not in the repo; Windows `start.ps1` not re-run
    after C08; C10–C12 branches (fork PRs #2, #3) not merged into the team repo.
  - **No real user validation (C12 not executed).** The simulation predicts that a non-technical box-office user
    cannot complete approval without help and that viewers miss a reservation number / e-mail — unconfirmed.
- **Release decision: HOLD** for anything beyond a supervised local demo; **CONDITIONAL** for the stated scope
  (demonstrating Create → Confirm → BR-02 on a local machine). Reasons: the declared scope is implemented and verified
  by automated tests and real-server trials (§3), but the C09 release conditions are still open (peer review,
  independent checkout, green CI — `docs/evidence-and-evolution.md` "C09 …", decision CONDITIONAL), the real C12
  validation was not run, so usability for real users is unknown, and there is no authentication. Conditions to lift:
  merge C10–C12 into the team repo with a tagged commit, record the C09 placeholders, run the real C12 with a
  participant outside the team and record it in the C11 forms.
