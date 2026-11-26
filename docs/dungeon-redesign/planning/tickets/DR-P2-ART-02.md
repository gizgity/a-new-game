# DR-P2-ART-02 — Vẽ và xuất sprite Chain Warden

Parent milestone: DR-P2
Kind: ART
Status: DONE
Revision: 1
Session assignment: `$dungeon-planning next` ngày 2026-11-23
Lock binding: [DR-P2 rev1 LOCKED](../locks/DR-P2_LOCK.json)
Execution card: [DR-P2-ART-02](../../../combat-v2/tasks/DR-P2-ART-02.md)

## Phạm vi và đầu vào

Sau khi khóa P2 và user duyệt đúng revision của [WARDEN-T01](../references/DR-P2-CONCEPT-02/README.md), tạo nguồn sprite riêng cho tạo hình mới. Atlas Q7C thiếu mặt nạ song sắt, tời vai, đối trọng, móc bất đối xứng và các góc của Phóng móc. Target chỉ phục vụ boss dungeon.

Task inputs: [DR-P2-CONCEPT-02](DR-P2-CONCEPT-02.md), [DR-P2-SPEC-03](DR-P2-SPEC-03.md). Trước khi thực hiện, mở card A-H2 gắn với lock, revision và hash đã duyệt.

## Output và acceptance

Source ImageGen độc lập, prompt/reference/provenance, atlas và bảng frame/pivot/scale cho bốn hướng. Giữ đúng tay, tư thế đứng/di chuyển, lấy đà/active/hồi của ba đòn, trúng đòn/chết. Tách đầu móc để CODE-08 đặt đúng tọa độ thật. Đo chân–đỉnh tại cùng zoom với Player và Grunt tiếp viện, đối chiếu alpha, tay và kích thước với target trên ảnh phòng Boss. Ghi manifest, so actual với target và danh sách khác biệt trước bàn giao CODE-08. Timing/collider theo S2.

## Kết quả

Bàn giao 52 khung thân và một đầu móc, kèm pivot chân, điểm neo xích ở ổ phóng và số đo 80/40/40 px tại zoom 1. [Bằng chứng ở tỷ lệ chơi và hướng dẫn tích hợp](../../evidence/DR-P2-ART-02/README.md) · [Manifest nguồn và export](../../art/DR-P2-ART-02/manifest-v1.json).

Technical PASS cho bộ nguồn, atlas, mapping, tái xuất, typecheck/build và bản copy trong dist. Visual target WARDEN-T01 rev1 đã duyệt. Đã đối chiếu ảnh ghép tại 320/390 dọc, 844 ngang, 1440 desktop, thang xám, năm Grunt và bốn góc. Vòng nện còn bị HUD touch che một phần ở góc trái. Integration, nhịp động và nghiệm thu thiết bị thật thuộc CODE-08 và VERIFY-01.

NEXT ACTION: CODE-08 dùng atlas Chain Warden khi ticket được giao và dependency còn lại đã hoàn tất.
