# DR-P3-CONCEPT-03 — Bố cục HUD trong màn và panel draft/build

Parent milestone: DR-P3
Kind: CONCEPT
Status: NEEDS_REVIEW
Revision: 2
Session assignment: Người dùng giao nghiên cứu game tương tự và làm lại toàn bộ layout HUD · 2026-11-19.
Source: [Plan P3 rev1](../DR-P3_PLAN.md), [S3 rev1](../specs/DR-P3_BUILD.md), [baseline R01–R12 V1](../../REVIEW_V1.md).
Lock binding: NOT_LOCKED
Execution card: [A-H2 · DR-P3-CONCEPT-03](../../../combat-v2/tasks/DR-P3-CONCEPT-03.md).

## Phạm vi và đầu vào

S3 §1/§3, R06–07, R10–12, P1 fixture lanes và target glyph. Đầu ra là **DR-P3-BUILD-T01 rev2** gồm HUD trong màn, mọi nút trên HUD, thông tin màn/nhân vật, minimap, cụm di chuyển/combat và panel liên quan. Nghiên cứu ba game và ghi quan sát áp dụng theo AGENTS. [Ranh giới P2/P4/P5/P6](../DR-P3_PLAN.md) · [Lịch sử rev1](DR-P3-CONCEPT-03_R1_HISTORY.md).

Cần hoàn tất [SPEC-01](DR-P3-SPEC-01.md), [SPEC-03](DR-P3-SPEC-03.md), [CONCEPT-02](DR-P3-CONCEPT-02.md). Các ticket dùng trực tiếp kết quả này gồm CODE-09.

## Thực hiện và nghiệm thu

Mockup HUD có tiến độ cửa/thưởng, độ sâu, HP/minimap, tạm dừng/ngôn ngữ, pending và cụm di chuyển/combat. Panel có tối đa 3 offer, túi và socket, nâng/phân giải, trạng thái thiếu mảnh và từ chối. Ghi dữ liệu/trigger mỗi trạng thái và bàn giao cho CODE-09/P6.

Đối chiếu label vi/en, 44 CSS px, scroll, panel hẹp, bốn góc 320/390 và desktop. Lưu ảnh baseline/target tách biệt, target được user duyệt trước integration.

Lưu reference, ảnh mockup/compare và metadata tại `docs/dungeon-redesign/planning/references/DR-P3-CONCEPT-03/rev2/`. Dùng Art Bible, ảnh được duyệt của game và game-art. Dừng ở duyệt visual.

## Trạng thái bàn giao

**DR-P3-BUILD-T01 rev2 · chờ duyệt visual.** Phản hồi “chưa đạt” mở lại bố cục toàn HUD, thay phạm vi layout rev1 cho review hiện tại. [Benchmark, bộ ảnh và bàn giao CODE-09/P6](../references/DR-P3-CONCEPT-03/rev2/README.md) · [Manifest rev2](../references/DR-P3-CONCEPT-03/rev2/manifest-v2.json) · [Trace](../references/DR-P3-CONCEPT-03/rev2/capture-v2.json).

Technical PASS cho hình học bản ghép. Đã kiểm 320/390 dọc, 844 ngang và ca inset, 1440 desktop, panel vi/en, cuộn dọc, hit area ≥44 CSS px và 17 so pixel khi đóng gồm 12 pose góc. Input/thiết bị thật còn chờ kiểm. CODE-09 cần target và spec lock DR-P3.
