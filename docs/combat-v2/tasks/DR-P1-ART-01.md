# DR-P1-ART-01 — Kit môi trường production riêng

Status: DONE
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P1 LOCK rev1 + ENV PACK-V1 design/visual; assignment next
Last updated: 2026-11-17
Related phase: DR-P1; previous task: DR-P1-LOCK-01
Source request: user `$dungeon-planning next`,2026-11-17, hội thoại hiện tại, không permalink.
Docs read: AGENTS/HANDOFF, dungeon-planning/handoff/game-art/imagegen skills, WORKFLOW/SPEC_LOCK/PROGRESS_FORMAT, MASTER_PLAN/HARNESS/DESIGN_BIBLE/REFERENCE_PROTOCOL/A-H2, ART_BIBLE/art-reference/DDR, ART ticket, lockrev1/ENV_CONTRACT/registration.

## 1. One change / Outcome
Before: ENV target chỉ có source/crops concept, chưa kit production.
After: source mới + exports/metadata/QA cho10families,16gate views và mapping3architectures theo ENVcontractrev1.
Why: cung cấp artwork P3 đúng target cho renderer P1 sau này.
Scope IN: docs/dungeon-redesign/art/DR-P1-ART-01; public/assets/dungeon chỉ exports đạt QA; ticket/progress/handoff.
Scope OUT: runtime integration, gameplay/collider/input/camera, topology, minimap, Bible/DDR, spec đã khóa, sibling, push/deploy.
Dependency: CONCEPT-01 approved; DR-P1_LOCKrev1 LOCKED; exact artifacts/refs/tools re-audit trước generation.

## 2. Design choices — theo lock
Baseline fallback: Q7A Broken Seal V2/Q7C crowd runtime; không đổi accepted assets.
Proposed change: production artwork theo exact approved ENV PACK-V1; không design delta.
Keep: G2 geometry/D32/cell16/q.75/face64/thickness16/opening192/Player P0, floor P3.
Supersedes: NONE.
Unknown/TBD: output fidelity/alpha/seams phải đo/xem, không tự PASS.
Platform/context:320/390portrait,844landscape,1440desktop,crowd/grayscale/corners; static composites chỉ asset QA.

## 3. Reference bindings
Baseline ref: docs/q7c/runtime/after-crowd-390.png và related accepted captures trong index.
Target ref: DR-ENV-T01 PACK-V1 APPROVED, contractrev1/registration/3architectures.
Reference manifest: docs/dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/manifest.json.
Must match:10families, authored orientations, cap/face/ground registration,4gate states physical identity,3architecture organizations, quiet obsidian palette.
Flexible: source sampling/trim/packing, không đổi world footprint/root/planes.
Must not infer: collider/AI/hazard/timing/difficulty hoặc runtime acceptance từ ảnh.
Source/rights: project approved inputs; generated output theo service terms; model/seed NOT_PROVIDED; không third-party/CC0/exclusivity claims. Production source mới, không concept crops.

## 4. Acceptance — kiểm chứng được
- [x] AC1:57exports đủ10families/gate16views/3architectures, metadata/hash/root/alpha/declared geometry.
- [x] AC2:9source mới,11calls/2rejected, exact prompts/input proofs/provenance/rights.
- [x] AC3: native inspection/3target comparisons/40G2C2composites/16actualQ7Cwallcomposites, không giả renderer mới.
- [x] AC4:735protectedfiles giữbytes, không src/loader/integration/accepted asset changes.
Evidence plan: source/manifest, export metadata, QA report và comparisons; gate nếu source lệch đáng kể.
Non-goals: runtime/device/FPS/combat/feel/playtest acceptance.

## 5. Approval gate
Approval status: APPROVED FOR IMPLEMENTATION trong scope source/export, chưa integration.
Approved scope: DR-P1-ART-01 được selector next giao; lockrev1 productionAuthorization/deps giữ hiệu lực.
Approved spec revision: S1rev4/Atlasrev2/placementrev2/G2rev1/C2rev1/Addendumrev1/ENVcontractrev1 theo lock.
Approved refs: ENV PACK-V1; Camera V7, không xin lại approval.
Approval quote/date/source: “oki duyệt”,2026-11-17, PACKv1/APPROVAL_V1.json; “Duyệt khóa DR-P1 rev1”,2026-11-17, locks/DR-P1_LOCK_APPROVAL_R1.json; assignment “next” lượt hiện tại.
STOP if: lock/hash/ref/tool thiếu/sai; artwork lệch target; cần đổi design để đạt.

## 6. Implementation
Prompt ID: [exact prompts/inputs](../../dungeon-redesign/art/DR-P1-ART-01/generation-inputs.json), input hashes tại manifest.
Changed files: card/ticket/history/progress/handoff; docs/dungeon-redesign/art/DR-P1-ART-01 source/export/QA; public/assets/dungeon exports mới.
Implementation commit: NONE — local only.
Build/typecheck/focused tests: NOT CHECKED; asset-only chưa integration.
Scope audit: PASS — không integration/accepted design delta; không thực hiện sibling.
Preview app scenario / baseline SHA / candidate SHA: NONE; static asset composites không world runtime.
Runtime evidence: baseline accepted refs, chưa new world renderer.
Compliance AC1..AC4: PASS theo [QA](../../dungeon-redesign/art/DR-P1-ART-01/QA.md) và [manifest](../../dungeon-redesign/art/DR-P1-ART-01/manifest.json). Alpha clipping không tự chứng minh raw planes; đã so source/overlays/target ở scale thực.

## 7. Review and handoff
Technical: PASS — source/export only;57PNG nonempty/alpha clean/seam0; priority/preservation mismatch0.
Visual review: target APPROVED; production fidelity agent-check MATCH; không user production acceptance mới.
User playtest: NOT APPLICABLE cho source task; milestone chưa accepted.
Known gaps: runtime/fade motion/input/combat/save/devices/iOS/Safari/FPS/feel chưa kiểm; concern đủ chỗ né giữ nguyên.2architecture attempts sai canvas đã loại/regen, không đổi spec. P1 chưa accepted.
Final status: DONE — technical source/export, không ACCEPTED.
NEXT ACTION (exactly one): dừng; lần user next sau selector chọn một ticket đủ gates, không tự integrate.
