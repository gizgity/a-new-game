# DR-P4-VERIFY-01 — Đối chiếu thực tế và bàn giao nghiệm thu DR-P4

Status: DONE (Technical PASS · Awaiting milestone review & user visual/playtest acceptance)
Kind: REVIEW
Revision: 1
Owner approval: Spec DR-P4 rev1 LOCKED (`DR-P4_LOCK.json`)
Last updated: 2026-11-27
Related phase: DR-P4 · CODE-01..06 & ART-01..03
Source request: `/dungeon-planning next` → DR-P4-VERIFY-01, ngày 2026-11-27.
Docs read: AGENTS, CURRENT HANDOFF, WORKFLOW, SPEC_LOCK, DR-P4_PLAN rev2, K-B rev7, DR-P4_LOCK rev1, SPEC-02/03/04/05, ART-01/02/03, CODE-05/06 và DR-P2-VERIFY-01.

## 1. Một thay đổi và kết quả

Kiểm chứng bản tích hợp DR-P4 sau CODE-05/06 (không sửa runtime, tuning hay art), chạy đủ focused traces cho hồi quy Warden và ba Boss mới (SPEC-02/04/05 + scaling A4/D01–D12 + K-X), chụp actual renderer trên Chrome 157 đa viewport/góc/thang xám/5 adds/touch–desktop, đối chiếu target đã duyệt và lập checklist playtest.

## 2. Bản chơi và môi trường

- Branch `codex/dungeon-skill-rework`, commit `41ec2ee`, lock `DR-P4_LOCK.json` rev1 (`a95acd0c…`), `dist/index.html` (`6c4aa355…`).
- Entry: `?playtest=dungeon-p4&profile=warden|archer|binder|regent[&case=gate]&lang=vi` (chẩn đoán có nhãn `injected`) và `?playtest=dungeon-p2&lang=vi` (hồi quy mặc định).
- Môi trường tự động: Node v25.2.1 (`node --test tests/*.test.mjs`, 476/476 PASS) + Headless Chrome 157.0.8103.81 (Windows x64 + DevTools touch emulation). Thiết bị di động thật và Safari/iOS chưa kiểm.

## 3. Reference bindings

- [DR-P4 rev1 LOCKED](../../dungeon-redesign/planning/locks/DR-P4_LOCK.json): K-B rev7, plan rev2, audit rev2, proof SPEC-02–05, bốn target (`DR-P2-WARDEN-T01` rev1, `DR-P4-ARCHER-T01` rev2, `DR-P4-BINDER-T01` rev2 theo DD-0004, `DR-P4-REGENT-T01` rev3 concept-only) và baseline K-W/K-A/K-E.

## 4. Acceptance

- [x] Typecheck, Vite build, 476/476 unit test và 13/13 focused simulation traces (`traces.json`) PASS: hồi quy Warden từ đầu map, Archer SPEC-04 (đủ 4 pattern + snag/hở chuông ×1,5 base vs echo thường + bước chéo + mod), Binder SPEC-05 (B-01..B-17, cặp pha 2, D05), Regent SPEC-02 (KC01–KC12, A4+D01..D12), K-X legality.
- [x] Actual Chrome 157 trên bản `dist/` (0 console/JS error, 0 404): 320/390 dọc, 844 ngang, 1440 desktop, bốn góc 390, thang xám, 5 adds Archer/Binder, touch HUD thuần (`.p3-touch`) tách riêng keyboard–mouse, hồi quy `dungeon-p2` và từ chối `profile=nope`.
- [x] Ghi nhận minh bạch mọi gap phát hiện được (`G-V01`..`G-V05` trong báo cáo): `.p4-label` chồng chữ phím ở chế độ keyboard, Regent 50% transform/pha 2/adds chưa chụp live trong browser (đã kiểm mô phỏng/atlas), tương phản thang xám áo Regent & vùng `fadeBehindBodies`, ghi chú art mang sang và giới hạn thiết bị thật.
- [x] Lưu checklist playtest đủ 4 Boss và cách báo lỗi; tách riêng Technical PASS / Visual Approval / User Playtest; không mở P5.

## 5. Kiểm chứng và bàn giao

- Hồ sơ đầy đủ: [docs/dungeon-redesign/evidence/DR-P4-VERIFY-01/README.md](../../dungeon-redesign/evidence/DR-P4-VERIFY-01/README.md) · [traces.json](../../dungeon-redesign/evidence/DR-P4-VERIFY-01/traces.json) · [browser.json](../../dungeon-redesign/evidence/DR-P4-VERIFY-01/browser.json).
- Technical: **PASS** (trong phạm vi ca đã chạy, kèm 5 gap/ghi chú mở G-V01..G-V05).
- Visual (bản tích hợp) và User Playtest: **NOT CHECKED** — thuộc quyền quyết định của người dùng.

NEXT ACTION: Chạy `/dungeon-planning next` để chuẩn bị gói duyệt milestone DR-P4 (`prepare_milestone_review`) hoặc sửa trước các điểm polish nhỏ (`G-V01`/`G-V03`) nếu người dùng yêu cầu.
