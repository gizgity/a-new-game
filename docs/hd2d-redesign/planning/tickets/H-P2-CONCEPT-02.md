# H-P2-CONCEPT-02 — Concept Sheet & Crowd/Grayscale Mockup: Player + 4 Pack Roles (`$game-art`)

Parent milestone: H-P2
Kind: CONCEPT
Status: DONE
Revision: 1
Session assignment: H-P2 spec-plan (2026-11-30)
Source: H06 + H-P2_ACTORS_ATLAS_SPEC.md (`K-A2`)
Lock binding: NOT_LOCKED
Execution card: NONE

## Intent và scope
Vấn đề / before: Cần chốt thị giác đồng style HD-2D Pixel (`~48–64px`, `NearestFilter`) cho Player và 4 loại Quái thường (Grunt, Archer, Volatile, Bulwark + leader/rarity cues) theo quy trình `$game-art` trước khi sản xuất toàn bộ sprite atlas 4 hướng.
Outcome / after: Concept sheet HD-2D cho Player + 4 Pack roles (kèm leader/rarity) + composite mockup crowd & grayscale trên nền hầm ngục 3D `?renderer=three` + checklist consistency `$game-art` trình User Visual Approval.
IN: `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-02/` (README, actors concept sheet PNG, crowd + grayscale runtime mockup PNG, provenance/prompt/checklist).
OUT: Chưa sinh production sprite atlases vào `public/assets/`, chưa sửa production code, chưa làm 4 Boss (`H-P4`).

## Dependencies và thứ tự
Spec dependencies: `H-P2_ENV_PBR_SPEC.md` (`K-A1`), `H-P2_ACTORS_ATLAS_SPEC.md` (`K-A2`), `ART_BIBLE.md`.
Artifact/task dependencies: `H-P2-SPEC-02`.
Output artifacts: `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-02/README.md`, `actors-concept-v1.png`, `actors-crowd-mockup-v1.png`.
Task bị ảnh hưởng phía sau: `H-P2-ART-02`, khóa lock `H-P2`.

## Acceptance và evidence
- [x] AC1: Concept sheet thể hiện rõ Player (mask ivory nhọn gãy, core cyan/mint `#9DFFE2`, jade plates, blade tay phải / gun tay trái) và 4 Pack roles (Grunt `#FF6F87`, Archer `#C399FF`, Volatile `#FFCC80`, Bulwark `#63D9F5`) + dấu hiệu Leader/Rarity cùng 1 style HD-2D pixel sắc nét, không bake shadow/VFX.
- [x] AC2: Có composite mockup tình huống đông quái (crowd) trên nền runtime `?renderer=three` kèm phiên bản grayscale kiểm chứng P0 Player và silhouette 4 role tách bạch rõ ràng.
- [x] AC3: Đầy đủ provenance (prompt, negative constraints, reference inputs từ `occult-actors.png` & `pack-actors-v1.png`, version) và checklist consistency `$game-art` đạt Reviewer/QA `PASS`.
- [x] AC4: Đưa vào `NEEDS_REVIEW` / `waitingHuman` để chờ **User Visual Approval** thật.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: Đã hoàn tất `docs/hd2d-redesign/planning/references/H-P2-CONCEPT-02/README.md`, `actors-concept-v1.png` (`3c3ab802...`) và `actors-crowd-mockup-v1.png` (`5c9d3c50...`, ghép tỷ lệ 1:1 `K-A2` lên nền runtime thật `?renderer=three` kèm baseline `H-P1` & True Luminance Grayscale toán học `Rec.601`).
Technical / visual / user playtest: Technical QA độc lập **`PASS`** (vòng 2). **User Visual Approval: `ACCEPTED`** (`"lgtm"`, 2026-11-30, `chat-session-hd2d-redesign`).
NEXT ACTION: Chạy `audit_planning` (`H-P2_READINESS_AUDIT.md`) và chuẩn bị `H-P2_LOCK.json` (`DRAFT`) trình User duyệt khóa spec `H-P2`.
