# H-P1 Readiness Audit — `spec-plan`

- **Milestone:** `H-P1`
- **Date:** `2026-11-29`
- **Verdict:** `PASS` (đủ điều kiện trình User Spec-Lock `H-P1_LOCK.json` rev1 `DRAFT`)

## 1. Kiểm tra Coverage & Deliverables
- `H-P1-SPEC-01` (`DONE`): [H-P1_RENDER_ADAPTER.md](specs/H-P1_RENDER_ADAPTER.md) rev1 (`K-R1`, `K-R2`, coverage `H01`, `H02`, `H04`) — `sha256(lf): bb6c4f1b0b004be15480650aca58854400706a7048265954299bc2c079f8168b`.
- `H-P1-SPEC-02` (`DONE`): [H-P1_THREE_PIPELINE.md](specs/H-P1_THREE_PIPELINE.md) rev1 (`K-R3`, coverage `H03`, `H05` bước 1) — `sha256(lf): df9a1ecae26e375c9848882f5dd17dbe7e182d8b9b0da74eb3c98d71ead41ea1`.
- [H-P1_PLAN.md](H-P1_PLAN.md) rev1 — `sha256(lf): 5897d093573cbe9895665ed1c12b6875c6311db0a5dabcdbd3f6b9988cbb6900`.

## 2. Kết quả Reviewer / QA độc lập
- **Vòng 1 (`CHANGES_REQUIRED`):** Phát hiện 4 lỗi kỹ thuật quan trọng trước khi viết code:
  1. `CameraProjection` đặt ở `src/render/types.ts` gây circular import & đổi `rootDir` `.test-build` → đã chuyển về `src/game/dungeon/camera.ts`.
  2. Local Y của billboard card cộng dư `height3d * 0.5` → đã sửa về `(offsetX3d, offsetY3d, 0)`.
  3. `FogExp2` mật độ cố định `0.014` làm tối đen Mobile Portrait → đã chuẩn hóa `fog.density = 0.55 / Math.max(1, dist)` và tăng `far = 350`.
  4. Hit feedback sửa trực tiếp `material.emissive` trên shared material → đã chuyển sang pre-allocate 4 material tĩnh (`normal`, `fade`, `hit`, `fadeHit`) cho mỗi atlas.
- **Vòng 2 (`PASS`):** Toàn bộ 4 lỗi Blocking + 2 lưu ý nhỏ (đường dẫn import TSL `three/addons/tsl/display/BloomNode.js` & wording `inspectSkills`) đã được sửa đầy đủ, 0 Blocking TBD.

## 3. Ranh giới
- Technical QA `PASS` xác nhận bộ spec đầy đủ, nhất quán và sẵn sàng khóa — **không thay thế User Spec-Lock Approval**.
- Chưa cài `three` và chưa sửa bất kỳ file nào trong `src/`.
