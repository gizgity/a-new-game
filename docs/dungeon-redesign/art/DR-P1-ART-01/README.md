# DR-P1-ART-01 — Production source/export kit

Revision 1 · 2026-11-17 · **DONE — TECHNICAL ASSET QA PASS**, chưa runtime/milestone acceptance. Assignment `$dungeon-planning next`; lock P1 rev1 LOCKED, ENV PACK-V1 design/visual approved. Source mới; concept sheets chỉ là image inputs, không crop thành production.

Scope: 10 environment families, gate 4 states ×4 orientations, 3 architectures, metadata và asset QA. 9 selected sources, 2 rejected, 57 exports. [Gallery](index.html), [QA/bindings/limits](QA.md), [manifest](manifest.json), [exact prompts/inputs](generation-inputs.json), [export metadata](exports/metadata.json). Model/seed NOT_PROVIDED. Project refs theo provenance Q7A/Q7C; generated theo service terms, không CC0/độc quyền/third-party claim.

Offline reproducer: chạy `export-kit.mjs` → `compare-kit.mjs` → `finalize-kit.mjs` bằng Node từ repo root, chỉ khi cần tái xuất sau source change. Đây là asset processing dùng Chrome/capture helper có sẵn, không game system hoặc dependency mới. Artifact HTML chứa file URLs của workspace Windows. Sau source change phải kiểm lại fidelity, không cập nhật hash để tự giữ approval. Final assets copy vào `public/assets/dungeon/`; không loader change/integration/build/deploy trong lượt này.
