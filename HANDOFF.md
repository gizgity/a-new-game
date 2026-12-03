# HANDOFF

## PROJECT GOAL
Xây dựng game HTML5 action roguelike hoàn chỉnh ở quy mô MVP, mobile-first + desktop-equivalent trên browser (điện thoại dọc/ngang, tablet và desktop keyboard/mouse), cùng gameplay depth, combat precision và visual quality. Ưu tiên free-tier, KISS, hiệu năng và khả năng mở rộng vừa đủ.

## TASK GOAL
Triển khai initiative `hd2d-redesign` (đã merge từ `spike/hd2d-redesign` sang `main`): thiết kế lại toàn diện CURSEBREAK sang phong cách **HD-2D Pixel (Three.js 2.5D + Unified Art/VFX/HUD/UX + Dual-Target Web/PC)** theo quy trình tối giản `feature-planning` (`H-P1`..`H-P7`).

## CURRENT — `hd2d-redesign` · `H-P6` (`PLANNING` — `AWAITING PLAN & PC WRAPPER DECISION`) · 2026-12-03

- **Source of Truth của initiative:** [docs/hd2d-redesign/PLAN.md](docs/hd2d-redesign/PLAN.md).
- **`H-P1`..`H-P5` (`DONE` / `ACCEPTED`):**
  - `H-P1`..`H-P4`: Three.js WebGPU/WebGL2 HD-2D renderer, PBR env + Tường Nam cutaway, Dev Panel `F9` + mobile `DEV` (dev-only), Player 116-frame + GPU Combat VFX, 4 Boss 2.5D HD-2D (`ACCEPTED 2026-12-02`; rework VFX skill Boss để lượt sau).
  - `H-P5` (`ACCEPTED 2026-12-03`): Fractured Occult Crisp HUD (`hd2dTokens.css`), Top-Center Boss Health Bar, nút skill bát giác obsidian, ẩn mục độ sâu trên mobile, Cây hành trình Slay-the-Spire × Fractured Occult với đường cong Bézier 2 lớp phát sáng & animation.
- **`H-P6` (Gỡ bỏ hoàn toàn `phaser`, chuyển Three.js làm renderer mặc định duy nhất, cập nhật `ART_BIBLE.md` & Dual-Target Web + PC Packaging):**
  - Cần User chốt: (1) chọn PC wrapper (**Electron**, **Tauri v2**, hoặc tạm bỏ qua PC packaging chỉ gỡ Phaser + tối ưu Web); (2) có làm rework VFX skill Boss trước `H-P6` hay làm `H-P6` ngay.

## NEXT ACTION
**Chờ User chốt lựa chọn cho `H-P6`** (PC wrapper: Electron / Tauri v2 / Web-only trước; và thứ tự `H-P6` vs rework VFX skill Boss) trước khi triển khai.
