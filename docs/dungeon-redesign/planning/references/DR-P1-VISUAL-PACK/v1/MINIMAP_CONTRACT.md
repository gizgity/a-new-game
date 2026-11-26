# MINIMAP-T01 candidate — SVG/state/layout contract

Revision1 · 2026-11-17 · PROPOSED / AWAITING USER VISUAL REVIEW. CONCEPT-03 được user batch scope mở trong lượt này; không production/P1lock. Camera V7 slot giữ nguyên, không hỏi duyệt lại camera.

## 1. Geometry và layout

`112×112CSSpx` slot ngoài playRect;8pxpadding/content96². North-up, `s=min(96/worldWidth,96/worldHeight)`, căn giữa **full bounds**, không fit theo known mask hoặc camera ellipse. Map dùng worldXY thật, không q nén Y. Body/collider/cast/game RNG không đọc minimap. C00 corridor6D≈3.22CSSpx; C07N70 stress≈2.41px; native-size board có cảhai, không chỉ ảnh phóng to.

Known chỉ tô cells thuộc actualG2mask được injected/revealed; unknown không xuất topology/pack/Boss. Player point theo world root thật, aim angle quay arrow; entry marker chỉ khi entrycellknown. Boss marker ở **doorway**, không Boss center. Slot/legend lane không phủ canvas hoặc pad; portrait320 và landscape844 có wrapping riêng, vi/en không overlap. SVG passive `pointer-events:none`, không click route/zoom/pan/radar/auto navigation.

## 2. State matrix và shapes

9samples: unknown, partial, eligible-undiscovered, discovered-locked, open, engaged, cleared, paused, reload. Full state boards vi/en dùng cùng topology C00 và **cùng Player entry pose**; fog và gate state đổi có chủ đích. Eligible-undiscovered không gate marker dù gate eligible/open. Paused giữ known snapshot; reload reset known/gate và Player entry theo contract K-X, không persist fog/save giả.

| Glyph | Shape/paint |
| --- | --- |
| Player | Mint arrow/ivory hierarchy, dark outline; current location/aim |
| Entry | Hollow circle, chỉknown |
| Locked | Diamond+cross |
| Open | Separated chevrons/brackets |
| Engaged | Square+double bars |
| Cleared | Checkmark |

6sourceSVG nguyên bản trong minimap/glyph-*.svg, viewBox16², pivot(8,8), rendered16CSSpx chứa ink≈6–7px vàpadding. Gate stroke1.1CSSpx, Player/entry1px. Map render dùng cùng raw paths/paint; no third-party/Screenshot crops. Enlarged/native contact sheet tách rõ. Frame obsidian bevel theo Q7B family accepted, authored project SVG trong docs; không ImageGen bitmap để giả UI vector.

## 3. i18n target labels

Runtime implementation sau lock phải dùng API `t(key)` và cả dictionaries; concept helper cũng có `t`vi/en, không player-facing English technical IDs. Bảng là contract, không sửa src/i18n.ts trong task này.

| Key | vi | en |
| --- | --- | --- |
| dungeonMap | Bản đồ | Map |
| mapUnexplored | Chưa khám phá | Unexplored |
| mapPartial | Đã khám phá một phần | Partially explored |
| mapEligibleUndiscovered | Đủ điều kiện · chưa khám phá cửa | Eligible · gate undiscovered |
| bossGateLocked | Cửa Boss khóa | Boss gate locked |
| bossGateOpen | Cửa Boss mở | Boss gate open |
| bossGateEngaged | Đang giao chiến | Boss engaged |
| bossGateCleared | Đã hoàn thành | Cleared |
| mapPaused | Tạm dừng · giữ bản đồ | Paused · map retained |
| mapReload | Vào lại · fog đặt lại | Re-enter · fog reset |
| mapPlayer | Người chơi | Player |
| mapEntry | Điểm vào | Entry |

Technical words/case IDs/counts trên gallery/stateboard là review annotations, không UI copy đề xuất. Accessibletitle map/status dùng bản dịch. Legend text ở lane đã wrap, không đẩy xuống canvas nếu locale dài. Không fake timer/resource/enemy radar.

## 4. Data/lifecycle và verify owner

State lấy từ live world session sau lock: known mask từ7D+LOS khi playing/cell hoặc gateVersion đổi, gate discovered độc lập thresholds; không cập nhật từ renderer. Concept dùng **injected known-cell snapshots**, không claim đã implement/test LOS/reducer/progression/playing/pause/reload. Chỉ vẽ known cells, no hidden path markers. Map snapshots nhiều fixture dùng cùng source graph/bounds và actual Player root, không đổi geometry để vừa slot.

Pause giữ map, resize reflowslot+flush captures theoC2; exit/restart xóa subscriptions/state đúng token, reload đi theoK-X/P5. SVG không tự giải quyết input; actual no-interception/touch/keyboard/cancel/fresh-press sau CODE/VERIFY. Chưa runtime/devices/FPS/iOS/Safari/playtest acceptance.

## 5. Evidence và gate

[state-board-vi](minimap/state-board-vi.png)/[en](minimap/state-board-en.png), [glyphs/native bounds](minimap/glyphs-and-bounds.png), [SVG states/metadata](minimap/states.json), full viewport8layouts/2locales trong [gallery](index.html), crowd/gray/4corners cùngslot. Native glyph shapes/unknown leak/slot rectangles/label wrap có static checks; user vẫn phải chốt readability. Target approval NONE; không tự ký từ SVG được tạo hoặc hash PASS.
