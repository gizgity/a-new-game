# DR-P2 — Tối ưu xử lý bầy quái

2026-11-23 · Technical PASS trên working tree nhánh dungeon. Người dùng báo cảnh bầy đông bị giật cả khi quái ở ngoài camera. [Card](../../../combat-v2/tasks/DR-P2-PERFORMANCE.md).

- A* chọn node bằng hàng đợi ưu tiên, giữ thứ tự hòa theo f, h và cell. Cache cạnh tĩnh theo bán kính, zone và mask cửa; đổi trạng thái cửa xóa cache. Tìm đường cho bầy ngoài camera dùng cùng luật.
- Tránh dựng lại map actor mỗi tick. Auto chỉ cần danh sách actor đang có thể được chọn. Đạn địch chỉ rà actor phía Player. Lọc nhanh kiểm khoảng cách trước LOS và tách thân mà giữ thứ tự actor và kết quả phép tính contact.
- Renderer đọc bounds camera một lần, bỏ tính pose cho sprite đã ngoài vùng cull và chỉ xếp lại depth khi cần. Cue có thể đi vào camera vẫn dùng vùng kiểm rộng đã có.

## Đo trước và sau

Tuyến seed 808/42, 5.049 ActionFrames, 3.631 tick dungeon đo thời gian CPU, bốn lượt mỗi bản trên Node 25.2.1 cùng máy. Cả hai hướng chạy đều kết thúc chiến thắng. Hash từng bước chứa vị trí, HP, tiến độ, hit, kill, projectile, cue, wave, reward và roster lấy mẫu đều trùng. [Mẫu đo và hash build](route-benchmark.json).

| Chỉ số CPU | Trước | Sau |
| --- | ---: | ---: |
| p95 tick dungeon, trung vị bốn lượt | 3,70 ms | 1,29 ms |
| Tick chậm nhất, trung vị bốn lượt | 27,46 ms | 6,13 ms |
| Tổng CPU 3.631 tick, trung vị | 3,61 s | 1,53 s |
| Tổng CPU trong `WorldQueries.path`, trung vị | 2,03 s | 0,33 s |

Typecheck/build và 429 test PASS. Bản Wi-Fi đã mở được trên Chrome. CPU benchmark này không gồm thời gian GPU hoặc một thiết bị di động thật; giật khi người dùng tự chơi trên máy đã báo vẫn cần kiểm lại. [Smoke và VFX trên bản mới](../DR-P2-COMBAT-FEEDBACK/browser.json).
