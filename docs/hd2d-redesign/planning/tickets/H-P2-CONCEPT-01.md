# H-P2-CONCEPT-01 — Concept Board & Runtime Mockup: Environment PBR Kit (`$game-art`)

Parent milestone: H-P2
Kind: CONCEPT
Status: ACCEPTED
Revision: 1
Session assignment: H-P2 spec-plan (2026-11-29)
Source: H05 + H-P2_ENV_PBR_SPEC.md (`K-A1`)
Lock binding: NOT_LOCKED
Execution card: NONE

## Intent và scope
Vấn đề / before: Cần chốt thị giác thực tế cho bộ Environment PBR Kit (sàn obsidian, tường Bắc/Đông/Tây, tường Nam cutaway, trụ vát, cổng 4 trạng thái, vòng nghi lễ, đài lửa) theo quy trình `$game-art` trước khi sản xuất PBR textures.
Outcome / after: Bộ concept board + composite mockup ghép đúng tỷ lệ lên cảnh runtime `?renderer=three` + checklist consistency `$game-art` (màu + grayscale + 4 góc) trình User Visual Approval.
IN: `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-01/` (README, concept PNG, runtime composite mockup PNG, provenance/prompt/checklist).
OUT: Chưa sinh production textures vào `public/assets/`, chưa sửa production code.

## Dependencies và thứ tự
Spec dependencies: `H-P2_ENV_PBR_SPEC.md` (`K-A1`), `ART_BIBLE.md`.
Artifact/task dependencies: `H-P2-SPEC-01`.
Output artifacts: `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-01/README.md`, `env-concept-v1.png`, `env-runtime-mockup-v1.png`.
Task bị ảnh hưởng phía sau: `H-P2-ART-01`, khóa lock `H-P2`.

## Acceptance và evidence
- [ ] AC1: Concept board thể hiện đầy đủ sàn obsidian PBR, tường/trụ vát, tường Nam cutaway, cổng 4 trạng thái, vòng nghi lễ và đài lửa đúng bảng màu P3 (`#090D19`/`#111925`/`#202D3A` + emissive tiết chế).
- [ ] AC2: Có composite mockup đặt cạnh/ghép trên screenshot runtime thật của `?renderer=three` (ghi rõ nhãn "composite concept", không giả là renderer live) + kiểm tra grayscale.
- [ ] AC3: Đầy đủ provenance (prompt, negative constraints, reference inputs, version, giới hạn sử dụng) và checklist consistency `$game-art` đạt Reviewer/QA `PASS`.
- [ ] AC4: Đưa vào `NEEDS_REVIEW` / `waitingHuman` để chờ **User Visual Approval** thật.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-01/README.md` (sha256 `9d355a971d7a7346d557fb39d7a364e163829bccea5d43a5653c7fdb45bd6dac`), `env-concept-v1.png`, `env-runtime-mockup-v1.png`, `runtime-three-d1440-baseline.png`.
Technical / visual / user playtest: Independent Reviewer/QA `PASS`; **User Visual Approval: `ACCEPTED`** ("AWAITING VISUAL APPROVAL - approved", 2026-11-29).
NEXT ACTION: Đã được duyệt thị giác; sẵn sàng khóa `H-P2_LOCK.json` sau khi `H-P2-CONCEPT-02` hoàn tất & được duyệt.
