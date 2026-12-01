# H-P2-SPEC-01 — Đặc tả HD-2D Art Direction, Environment PBR Kit & Readability (`K-A1`)

Parent milestone: H-P2
Kind: SPEC
Status: DONE
Revision: 1
Session assignment: H-P2 spec-plan (2026-11-29)
Source: H05, H06 + P0_PLAN.md rev1 + H-P2_PLAN.md rev1
Lock binding: NOT_LOCKED
Execution card: NONE

## Intent và scope
Vấn đề / before: `H-P1` mới dùng texture obsidian procedural 256px (Voronoi) và vòng nghi lễ vẽ canvas làm khung kỹ thuật; chưa có chuẩn thống nhất về pixel scale, PBR normal/roughness/emissive, đài lửa, bảng màu HD-2D dưới ánh sáng động & Bloom, cũng như đối chiếu 3 game tham khảo.
Outcome / after: Đặc tả hoàn chỉnh hợp đồng `K-A1` làm chuẩn mỹ thuật gốc cho toàn bộ `H-P2..H-P6`: đối chiếu >= 3 game tham khảo, quy tắc HD-2D Pixel Scale & texel density, bảng màu Neon Occult HD-2D + tầng đọc P0–P3 (màu & grayscale dưới ACES + Bloom), đặc tả bộ PBR texture kit (sàn/tường Bắc-Đông-Tây/tường Nam cutaway/trụ/cổng 4 trạng thái/vòng nghi lễ/đài lửa) và ngân sách 60 FPS.
IN: `docs/hd2d-redesign/planning/specs/H-P2_ENV_PBR_SPEC.md`.
OUT: Chi tiết atlas nhân vật (`H-P2-SPEC-02`), sinh ảnh concept (`H-P2-CONCEPT-01`), code implementation (`H-P2-CODE-01`).

## Dependencies và thứ tự
Spec dependencies: `BASELINE.md` (APPROVED), `P0_PLAN.md` rev1 (APPROVED), `H-P1_THREE_PIPELINE.md` rev1 (ACCEPTED), `ART_BIBLE.md`.
Artifact/task dependencies: NONE.
Output artifacts: `docs/hd2d-redesign/planning/specs/H-P2_ENV_PBR_SPEC.md`.
Task bị ảnh hưởng phía sau: `H-P2-SPEC-02`, `H-P2-CONCEPT-01`, `H-P2-ART-01`, `H-P2-CODE-01`.

## Acceptance và evidence
- [ ] AC1: Có đối chiếu ít nhất **3 game tham khảo** gần bài toán (HD-2D 2.5D PBR + pixel sprite + dark occult action roguelike readability), rút ra nguyên tắc áp dụng cụ thể cho CURSEBREAK.
- [ ] AC2: Chốt hợp đồng `K-A1`: Pixel Scale (`~48–64px`, `NearestFilter`), bảng màu HEX Neon Occult HD-2D, ngưỡng luminance/contrast cho P0–P3 cả màu và grayscale dưới ACES Tonemapping + Bloom (`threshold = 1.35`).
- [ ] AC3: Đặc tả rõ danh mục PBR texture kit (`diffuse`, `normal`, `roughness`, `emissive`), kích thước, tiling/UV, kênh màu/colorSpace, quy tắc tường Nam cutaway và prop đài lửa tương thích `ThreeDungeonEnvironment.ts` & `ThreeLightingAndPost.ts`.
- [ ] AC4: Nêu rõ ngân sách hiệu năng 60 FPS (VRAM, draw calls, fallback an toàn) và ràng buộc giữ nguyên 100% Phaser mặc định + 249+ tests. Không có Blocking TBD; đạt Reviewer/QA `PASS`.

## Kết quả khi execution thực sự diễn ra
Changed files / commit / evidence: `docs/hd2d-redesign/planning/specs/H-P2_ENV_PBR_SPEC.md` (rev1, sha256 `403a9322414e214112c47e2ce5bec3d93ab15bde273142c18c3e093bf2768aa2`).
Technical / visual / user playtest: Independent Reviewer/QA `PASS` (sau 1 vòng sửa 4 mục).
NEXT ACTION: Chờ khóa `H-P2_LOCK.json` sau khi các ticket `SPEC`/`CONCEPT` còn lại hoàn tất.
