# Hồ sơ trình khóa Spec — DR-P6 rev1

Revision: 1 · 2026-11-28 · **DRAFT — AWAITING USER SPEC-LOCK APPROVAL**

## 1. Phạm vi khóa DR-P6 rev1
Khóa bộ đặc tả **K-U rev4** và target visual **`DR-P6-UI-T01` rev1** làm căn cứ triển khai 4 ticket pha `spec-implement` (`DR-P6-CODE-01..03`, `DR-P6-VERIFY-01`):
1. **Adaptive Audio & Mix (`K-U §2`, `U-01..U-08`):** `dungeonMusicState(snapshot)` dùng 7 track có sẵn theo clear progress / số quái aggro / Boss phase (bỏ đồng hồ 5 phút & Anomaly Arena), hysteresis `3 s`, duck `-3 dB` giữ transport khi mở Draft/Build, freeze khi Pause/blur, không restart khi hitstop, và nối volume/mute từ `DungeonSettings` vào cả `AdaptiveMusic` + `DungeonP2Audio`.
2. **Tutorial 3 nhóm, Settings & Input/Blur Lifecycle (`K-U §3`, `U-09..U-16`):** 3 nhóm hint (`move_dash`, `skills`, `flask_draft_tree`) + `Skip` + `tutorialDismissed?: boolean` tương thích save v1, đủ 8 điều khiển Settings R10 (`reduceCameraShake`, âm lượng, ngôn ngữ, auto-main, xem lại hướng dẫn), blur/visibility auto-pause + `flushInput()` + buộc nhấn Continue (fresh-press), chống click-through, 32 key i18n `vi`/`en`.
3. **Target UI đã duyệt (`K-U §4`, `DR-P6-UI-T01` rev1):** Settings Panel (Menu & Pause), Pause Overlay, Tutorial Hint Banner và sửa badge `MỞ` ở `320px` — đã đạt **USER VISUAL APPROVAL** (`"ok duyệt 01"`, 2026-11-28).
4. **Device, Viewport, Input & Crowd Performance (`K-U §5`, `V-01..V-06`):** 6 viewport (`320×568`, `390×844`, `844×390`, `768×1024`, `1440×1000`, `1920×1080`), input `≤ 2` tick & `p95 ≤ 80 ms`, benchmark crowd 60 s (`30–60` / `80` / `120` quái, mục tiêu `avg ≥ 55 FPS` & `p95 ≤ 25 ms`, tối ưu hot path bắt buộc simulation digest **bit-identical**), tách rõ phần thiết bị vật lý ghi `NOT CHECKED`.
5. **Full-Run 9-Node & Bảo vệ Production (`K-U §6`, `V-07..V-12`):** full-run 9 node (`FR-01..FR-09`), 3 kịch bản quan sát power feel C21, tuyến `?playtest=dungeon-p6` giữ nguyên `src/main.ts` (Arena cũ) & save Arena cũ, tách biệt 3 lớp nghiệm thu (`Technical` / `Visual` / `Playtest`).

## 2. Manifest trình khóa
- Manifest DRAFT: [DR-P6_LOCK.json](DR-P6_LOCK.json) (pin đúng **13 artifact** kèm SHA-256 thật: `K-U rev4`, `DR-P6_PLAN.md rev1`, `DR-P6_READINESS_AUDIT.md rev1` PASS, `evidence/DR-P6-SPEC-01`, `evidence/DR-P6-SPEC-02`, `TARGET DR-P6-UI-T01` + `APPROVAL_R1.json` + `settings-390-vi.png`, và 5 baseline lock `DR-P1..P5`).
- Việc khóa spec **chỉ** cho phép mở triển khai `DR-P6-CODE-01..03` và `DR-P6-VERIFY-01`; không phải runtime PASS hay user playtest acceptance.

## 3. Quyết định cần người dùng xác nhận
Nhắn **"Duyệt khóa DR-P6 rev1"** để chuyển `DR-P6_LOCK.json` sang `LOCKED` và bắt đầu pha `spec-implement` (hoặc nêu điểm cần chỉnh sửa trước khi khóa).
