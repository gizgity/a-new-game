# DR-P3-CODE-09 — HUD và panel P3 dùng chung trạng thái thật

Status: IMPLEMENTED-NEEDS-REVIEW
Kind: IMPLEMENT
Revision: 1
Last updated: 2026-11-21
Source request: “$dungeon-planning next”, hội thoại hiện tại, 2026-11-21.
Docs read: AGENTS, HANDOFF, P0 §5–6, P3 Plan rev2, K-A Actions/Rewards, delta HUD/input, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2 và Art Bible.

## 1. Outcome

Thay cụm chẩn đoán bằng HUD và panel của P3. Người chơi thấy HP, ô, hồi chiêu và tiến độ thật, xem thưởng rồi xác nhận, chỉnh build trong cửa sổ hợp lệ. Dùng entry P3, dependencies CODE-07/08, ART-02/03 và CONCEPT-03/04. Giữ K-W/camera/auto-query và combat theo lock. AI, tài nguyên bình P2, save P5 và entry mặc định nằm ngoài scope.

## 2. Reference bindings

- Baseline: [CODE-08](../../dungeon-redesign/evidence/DR-P3-CODE-08/README.md), seed 808.
- Spec: [DR-P3 lock rev1](../../dungeon-redesign/planning/locks/DR-P3_LOCK.json), “Duyệt khóa DR-P3 rev1”, 2026-11-20.
- Touch: [DR-P3-BUILD-T01 rev4](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev4/manifest-v4.json), “duyetj”, 2026-11-20. HP, thứ tự năm nút, joystick nổi, dấu Auto.
- Desktop/panel: [DR-P3-DESKTOP-PANEL-T01 rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-04/manifest-v1.json), “duyệt”, 2026-11-20. HP, tiến độ, hàng phím và foreground draft/build/pause/map.
- Glyph: [DR-P3-GLYPH-T01 rev1](../../dungeon-redesign/planning/references/DR-P3-CONCEPT-02/manifest-v1.json), “Duyệt visual DR-P3-GLYPH-T01 rev1”, 2026-11-19.
- Source/rights và export theo [ART-02](../../dungeon-redesign/evidence/DR-P3-ART-02/README.md) và [ART-03](../../dungeon-redesign/evidence/DR-P3-ART-03/README.md). Có thể giảm che khuất tại vùng giao nhau theo H05. Số minh họa trong ảnh không là dữ liệu gameplay.

## 3. Acceptance và bằng chứng

- H01–H04: joystick, bounds, điểm world, cancel và fresh press.
- H05: silhouette/cue ở góc và vùng HUD, hitbox 44 CSS px, màu và grayscale.
- H06: Auto/reduced motion, panel vi/en và giao dịch/retry thật.
- Typecheck, build, focused tests và entry P1/mặc định.
- Evidence: docs/dungeon-redesign/evidence/DR-P3-CODE-09/.

## 4. Implementation và review

- `src/dungeonFixture.ts`, `src/dungeonActionFixture.ts` và `src/entry.ts` nối HUD/bản đồ/pause/draft vào fixture P3. `src/ui/DungeonP3Hud.ts`, `src/ui/DungeonP3Panel.ts` và `src/ui/dungeonP3.css` dùng tài sản đã duyệt. `src/i18n.ts` thêm key vi/en. Adapter đọc kết quả thật từ input, action clock, session, build và reward.
- Technical PASS · Chrome 157 H01–H06, 378 test và build gồm typecheck. Bằng chứng là candidate tại workspace trên baseline `dc16744`. [Ảnh renderer và kết quả](../../dungeon-redesign/evidence/DR-P3-CODE-09/README.md).
- Visual tích hợp và user playtest chờ nghiệm thu. Touch trong Chrome dùng mô phỏng thiết bị. Chưa đo cold start/FPS thiết bị.

**NEXT ACTION:** Lượt `$dungeon-planning next` kế tiếp thực hiện DR-P3-VERIFY-01.
