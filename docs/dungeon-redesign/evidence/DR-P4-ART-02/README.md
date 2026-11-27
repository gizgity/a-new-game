# DR-P4-ART-02 — Hồ sơ sprite Seal Binder (vẽ bằng code)

2026-11-27 · Technical PASS trong phạm vi bộ nguồn · Visual/playtest: NOT CHECKED. [Manifest](../../art/DR-P4-ART-02/manifest-v1.json) · [Card A-H2](../../../combat-v2/tasks/DR-P4-ART-02.md) · [Target rev2](../../planning/references/DR-P4-CONCEPT-02/rev2/README.md) · [DD-0004](../../../../DESIGN_DECISIONS.md#dd-0004--sprite-runtime-seal-binder-vẽ-bằng-code).

## Đầu ra

- [draw_binder.py](../../art/DR-P4-ART-02/draw_binder.py) (Pillow, supersample ×4, seed cố định) tái xuất toàn bộ: `py docs/dungeon-redesign/art/DR-P4-ART-02/draw_binder.py`. Không có source ImageGen (DD-0004).
- Atlas 11 khung `public/assets/dungeon/p4/binder-v1.{png,json}`, hộp logic 320, pivot sàn (160,168), thân lơ lửng 14 px, idle cao theo manifest.
- Khung: `idle` (khép, cũng dùng cho windup Ấn truy), `hit`, `rise` (bay lên), `slam` (giáng), `open` + `open_active` (Vành kép/Thập tự ấn), `stuck` (kẹt, mũi cắm lên ấn tích), `death_0..2`, `seal` (decal Ấn tích 128 px).
- Manifest ghi bbox, pivot và điểm neo từng khung (`core` lõi kim cương, `tip` mũi, `ringCenter`/`wingTipL/R` cho Vành kép, `impact`, `sealContact`).
- [Contact board](../../art/DR-P4-ART-02/contact-board.png) + [thang xám](../../art/DR-P4-ART-02/contact-board-gray.png); [ảnh ghép lên capture phòng 390](../../art/DR-P4-ART-02/composite-390.png) ([2×](../../art/DR-P4-ART-02/composite-390-2x.png), [xám](../../art/DR-P4-ART-02/composite-390-gray.png)) từ [composite.py](../../art/DR-P4-ART-02/composite.py). Đây là ghép concept, không phải renderer thật.

## Đã kiểm

- Mở contact board và ảnh ghép bằng Read: nhận dạng khớp concept rev2 (ba phiến ngà, bevel obsidian, lõi son, mũi ngà, ấn tích khung vuông). Binder tách rõ khỏi sàn tối ở màu và xám.
- Hash atlas/JSON trong manifest; chạy lại script tạo cùng kết quả (seed cố định).

## N/A và giới hạn

- **Bốn hướng: N/A** — concept rev2 chỉ có một góc, thân lơ lửng gần đối xứng. Không có recovery sống riêng (K-B dùng idle).
- Kích thước thân (~idle cao) và tỉ lệ với Player là ước lượng theo concept; chưa đo trên renderer. CODE-05/VERIFY-01 cần chốt scale với `r = 1D`.
- Chi tiết thấp hơn painterly của concept ImageGen (vẽ bằng code theo DD-0004); user có thể yêu cầu nâng chất lượng.
- Thiếu ảnh ghép 320/844/1440, đông adds và bốn góc, cùng visual approval và playtest: thuộc VERIFY-01. Bóng sàn do renderer vẽ (không nướng vào sprite); decal Ấn tích hiện một biến thể, chưa có trạng thái bị tiêu/mờ.
