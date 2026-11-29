# Task Card A-H2 — DR-P6-SPEC-01

- **Task ID:** `DR-P6-SPEC-01`
- **Parent milestone:** `DR-P6` (Trải nghiệm full-run và nghiệm thu)
- **Revision:** 1 · 2026-11-28
- **Status:** DONE (design-only)
- **Authorization:** `/feature-planning next` (2026-11-28).

## Scope / Anti-scope

- **IN:** hoàn thiện K-U rev2 §2–3 (đóng `G-P6-01` và `G-P6-02`): interface `DungeonMusicSnapshot` và hàm thuần `dungeonMusicState`, hysteresis 3,0 s chống giật tầng nhạc, duck `-3 dB` giữ transport cho Draft/Build (`AdaptiveMusic.setDucked`), freeze pause/blur và bảo toàn transport qua hitstop / transform freeze 1,4 s / `bossDeathHold` 1,15 s, công thức mix & API `setVolume`/`setMuted` của `DungeonP2Audio`, state machine Tutorial 3 nhóm + Skip + Replay + `tutorialDismissed?: boolean` tương thích ngược `schemaVersion: 1`, bảng 8 điều khiển Settings & `reduceCameraShake`, ma trận lifecycle 10 màn hình + blur auto-pause + fresh-press + chống click-through, bảng i18n keys `vi`/`en` mới và bộ 16 vector tĩnh `U-01..U-16`.
- **OUT:** chưa sửa code production (`src/`), chưa tạo mockup UI (`DR-P6-CONCEPT-01`), chưa lập protocol đo thiết bị/FPS (`DR-P6-SPEC-02`), chưa khóa lock `DR-P6`.

## Evidence và kết quả

- Spec cập nhật: [K-U rev2 §2–3](../../dungeon-redesign/planning/specs/DR-P6_EXPERIENCE.md)
- Bộ vector tĩnh & xác minh chéo: [DR-P6-SPEC-01 Evidence](../../dungeon-redesign/planning/evidence/DR-P6-SPEC-01/README.md) (`U-01..U-16`).
- **Technical (design spec):** PASS.
- **Visual / User playtest:** N/A (design-only; nghe nhạc thực tế và UI mockup thuộc các bước sau).
