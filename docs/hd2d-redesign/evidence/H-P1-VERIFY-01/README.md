# H-P1 Milestone Review & Playtest Handover (`?renderer=three`)

- **Milestone:** `H-P1` — Render Adapter, Three.js Foundation & HD-2D Vertical Slice
- **Branch:** `spike/hd2d-redesign` (không chạm `main`)
- **Lock:** [H-P1_LOCK.json](../../planning/locks/H-P1_LOCK.json) (`LOCKED`, rev1, 2026-11-29)
- **Date:** `2026-11-29`
- **Status:** `READY_FOR_USER_PLAYTEST_ACCEPTANCE` (`Technical PASS` ≠ `User Playtest Acceptance`)

---

## 1. Phần đã kiểm chứng tự động (Technical PASS)

- **`npm run typecheck`:** PASS (`tsc --noEmit`, 0 lỗi).
- **`npm test`:** PASS (**249/249** tests — gồm 246/246 tests lõi Dungeon hiện hữu + 3 focused tests mới trong `tests/hd2d-render-adapter.test.mjs` cho `resolveRendererKind`, `WorldCamera.setProjection`, và `ThreeCameraRig` `screenToWorld`/`worldToScreen` roundtrip `< 0.5` world px trên Desktop `1440×900`, Mobile Portrait `390×844` & `320×844`, Mobile Landscape `844×390`).
- **`npm run build`:** PASS (`tsc --noEmit && vite build`, tách chunk riêng `PhaserDungeonAdapter` và `ThreeDungeonAdapter` / `three.webgpu` / `three.tsl` / `BloomNode` — đường chạy mặc định Phaser không kéo Three.js).
- **Independent Reviewer/QA:** Cả 4 ticket (`H-P1-CODE-01`, `H-P1-CODE-02`, `H-P1-CODE-03`, `H-P1-VERIFY-01`) đều đã đi qua Coder + QA độc lập đạt `PASS`.

## 2. Phần chưa kiểm / Cần cảm nhận & thiết bị thật (`NOT CHECKED`)

- Trải nghiệm chơi trực tiếp trên trình duyệt thật (WebGPU và fallback WebGL2), cảm nhận chiều sâu 3D, ánh sáng động, bóng đổ mềm, Bloom & độ dễ đọc telegraph trong chiến đấu.
- Độ ổn định **60 FPS** thực tế trên máy tính/GPU tầm trung và điện thoại vật lý (Android/iOS).
- Độ chính xác ngắm chuột/phím Desktop và joystick/touch Mobile ở cả 4 góc màn hình (không bị HUD che).
- **User Playtest Acceptance `H-P1`** (cần xác nhận của người dùng trước khi mở `H-P2`).

---

## 3. Cách chạy so sánh trực tiếp Phaser cũ vs Three.js 2.5D

Chạy dev server local:
```powershell
npm run dev
```

Mở song song 3 URL trên trình duyệt:
1. **Bản Phaser mặc định (cũ):** `http://localhost:5173/a-new-game/`
2. **Bản Three.js 2.5D (ưu tiên WebGPU, tự fallback WebGL2):** `http://localhost:5173/a-new-game/?renderer=three`
3. **Ép test fallback WebGL2:** `http://localhost:5173/a-new-game/?renderer=three&gpu=webgl2`

*(Kiểm tra backend thực tế trong DevTools Console bằng: `window.__DR_P6_DEBUG__.inspect().renderer` → xem `kind: "three"` và `backend: "webgpu"` hoặc `"webgl2"`.)*

---

## 4. Checklist Playtest ngắn cho `H-P1`

| # | Tình huống & Thao tác | Kết quả mong đợi (Đạt) |
| --- | --- | --- |
| 1 | Vào phòng 1 trên cả bản mặc định và `?renderer=three` | Bản mặc định chạy nguyên vẹn như cũ; bản `?renderer=three` thấy rõ sàn đá obsidian 3D có phản chiếu ánh sáng, tường/trụ vát 3D, vòng tròn nghi lễ phát sáng, depth fog nhẹ và HDR Bloom. |
| 2 | Di chuyển WASD / Joystick, xoay hướng, bắn/chém kỹ năng (Left Click / E / R / Right Click Dash) | Player, quái thường và Boss hiển thị billboard 3D sắc nét, đổi hướng/pose chuẩn, đổ bóng mềm trên sàn; đạn/kỹ năng phát ra ánh sáng điểm động hắt lên sàn đá obsidian; chuột ngắm bắn đúng vị trí con trỏ. |
| 3 | Né đòn quái & quan sát telegraph (`prepare` đỏ đứt nét → `imminent` vàng liền → `active`) | Telegraph trên sàn 3D đọc rõ ràng, không bị Bloom hay ánh sáng che khuất; khi đi sau tường hoặc đứng sau quái/Boss có fade vật cản để luôn thấy Player. |
| 4 | Đi tới cổng Boss (`locked` → dọn quái → `open` → bước vào `engaged` → hạ Boss `cleared`) | Cổng 3D đổi màu emissive rõ theo 4 trạng thái; Boss & arena props hiển thị đầy đủ; HUD `DungeonExpeditionUi` hoạt động bình thường không che 4 góc. |
| 5 | Thử `?renderer=three&gpu=webgl2` và thu phóng/resize cửa sổ (Desktop + Mobile emulation/thiết bị thật) | Fallback WebGL2 hoạt động mượt không lỗi console, không đen màn hình ở Mobile Portrait; giữ ổn định ~60 FPS. |
