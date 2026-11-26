# DR-P2-ART-02 — Nguồn sprite Chain Warden

Status: DONE · PRODUCTION SOURCE
Kind: IMPLEMENT
Revision: 1
Owner approval: DR-P2 lock rev1 và DR-P2-WARDEN-T01 rev1
Last updated: 2026-11-23
Related phase: DR-P2 · sau ART-01
Source request: “next”, hội thoại hiện tại, tiếp tục `$dungeon-planning next`.

## 1. Một thay đổi

Bàn giao nguồn sản xuất và atlas Chain Warden cho lát cắt dungeon P2. Atlas Q7C làm chuẩn camera. Tạo hình hiện hành lấy mặt nạ song sắt, tời vai, chân nặng và hai tay bất đối xứng từ WARDEN-T01.

Phạm vi gồm thân bốn hướng theo trạng thái, đầu móc riêng, scale, pivot và ảnh đối chiếu. Renderer, cue động, hình học contact, lịch đòn, collider, camera, HUD, arena mặc định và nghiệm thu tích hợp thuộc ticket khác.

## 2. Phương án

Giữ cùm đối trọng ở tay phải, móc và tời ở bên trái. Tách đầu móc trong lúc phóng để CODE-08 đặt theo tâm thật. Mốc đứng ở zoom 1 là 80 world px của Warden, 40 của Player và 40 của Grunt tiếp viện. Giữ tỷ lệ đồng nhất giữa pose trong từng hướng. Đòn Nện có thể giơ đối trọng cao hơn mốc đứng.

## 3. Binding

- [DR-P2 lock rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json) · [S2 Slice rev3 §2](../../dungeon-redesign/planning/specs/DR-P2_SLICE.md#2-binding-một-chain-warden-trên-room-mask-k-w).
- [WARDEN-T01 rev1](../../dungeon-redesign/planning/references/DR-P2-CONCEPT-02/manifest.json) · [Danh sách ảnh duyệt](../../dungeon-redesign/planning/references/DR-P2-CONCEPT-02/README.md) · [Q7C](../../q7c/runtime-assets.json).
- [Grunt tiếp viện ART-01](../../dungeon-redesign/art/DR-P2-ART-01/bindings-v1.json). Scale, pivot và kích thước đóng gói điều khiển hiển thị. Hình học và clock lấy từ S2.

## 4. Tiêu chí

- [x] Bốn hướng có đứng, đi, trúng đòn, chết và ba pha của từng đòn.
- [x] Tay và vũ khí khớp target. Đầu móc riêng, pha phóng để lộ ổ phóng trống.
- [x] Đo tỷ lệ đứng 80/40/40, kiểm alpha và chân neo. Đối chiếu capture phòng Boss ở 320/390 dọc, 844 ngang, 1440 desktop, thang xám, năm tiếp viện và bốn góc.
- [x] Ghi prompt, nguồn ảnh thật, manifest, mapping, giới hạn tải và các ca cần kiểm trong bản tích hợp.

## 5. Approval

“Duyệt khóa DR-P2 rev1” ngày 2026-11-23 theo [biên bản](../../dungeon-redesign/planning/locks/DR-P2_LOCK_APPROVAL_R1.json). “duyệt” ngày 2026-11-22 cho [WARDEN-T01 rev1](../../dungeon-redesign/planning/references/DR-P2-CONCEPT-02/manifest.json). Giữ gate nếu nguồn production lệch đáng kể so với target.

## 6. Thực hiện và bằng chứng

Bảy sheet ImageGen, atlas 1024×1024, mapping, export và đối chiếu theo [manifest](../../dungeon-redesign/art/DR-P2-ART-02/manifest-v1.json) và [báo cáo](../../dungeon-redesign/evidence/DR-P2-ART-02/README.md). Đã sửa riêng tư thế lấy đà và ra đòn của Móc để giữ tay trái duỗi và chỉ có một đầu móc trong cảnh. Typecheck, build, tái xuất và kiểm asset trong dist PASS. Commit chưa tạo.

## 7. Bàn giao

Technical PASS cho bộ nguồn. Visual target đã duyệt. Ảnh góc trái touch cho thấy HUD che một phần vòng nện. Renderer, nhịp chuyển pha và nghiệm thu thiết bị thật thuộc CODE-08 và VERIFY-01.

**NEXT ACTION:** Bàn giao atlas cho CODE-08 khi ticket được giao và dependency còn lại đã hoàn tất.
