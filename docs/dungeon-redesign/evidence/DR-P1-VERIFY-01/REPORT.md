# DR-P1-VERIFY-01 — World G2

Ngày 2026-11-19 · Candidate local trên `codex/dungeon-skill-rework`, nền `dc16744`. Lock DR-P1 rev1. [Tệp và SHA-256](candidate.json).

| Mục S1 | Kết quả P1 | Bằng chứng |
| --- | --- | --- |
| W01 · Tái lập identity | PASS. Seed 808 có cùng SHA-256 ở Node, touch vi và keyboard en. Reset tạo session mới, giữ definition. Browser giả lập thiếu SubtleCrypto khớp cùng digest. | [World results](../../planning/evidence/CODE-01/results.json), [entry flows](../../planning/evidence/CODE-07/flows.json), [traversal](traversal.json) |
| W02 · Route và ngân sách | PASS. 9 ca, 8.714 member đối chiếu theo ID và tọa độ. 8 canonical graph khác nhau. C00 exact RNG trên seed 808. C01–08 inject roster tổng hợp theo worksheet. Hai ngân sách và geometry đều qua kiểm, đủ 8 transform có seed roll thật. | [Rosters, route và digest](../../planning/evidence/CODE-01/results.json) |
| W03 · Từ chối input/map lỗi | PASS. Identity, modifier snapshot, graph đứt, budget zero elite và hết 16 attempt đều có lý do. Seed 0 ra màn lỗi và thử lại seed 0 với cùng kết quả. | [World results](../../planning/evidence/CODE-01/results.json), [entry flows](../../planning/evidence/CODE-07/flows.json) |
| W04 · Chuyển động | PASS. Cùng mask được dùng cho sweep, slide, góc, cửa và A*. Touch thực trong Chrome mô phỏng đi từ entry qua M05 vào O01. | [Queries](../../planning/evidence/CODE-02/results.json), [traversal](traversal.json), [M05](M05-main.png), [O01](O01-optional.png) |
| W05 · Wall queries | PASS. Sweep trả contact đầu theo bán kính, kể cả delta dài hơn 1 cell. Tầm nhìn và đạn test bị chặn hai chiều khi cửa khóa/engaged/cleared. | [Queries và state](../../planning/evidence/CODE-02/results.json) |
| W06 · Fog/cửa | PASS. Discovery độc lập với kill. Pending draft giữ cửa khóa. Inject tiến độ đủ ngưỡng, người chơi đi qua cửa thì engaged. Clear injected cho trạng thái cleared và tiếp tục cô lập. Verify reducer có stale request, identity, sequence và trạng thái sống. | [Session](../../planning/evidence/CODE-04/session.json), [luồng cửa](../../planning/evidence/CODE-07/flows.json) |
| W08 · Lifecycle | PASS. Pause/blur/resize ngắt input, resume cần thao tác mới, reset giữ digest và bắt đầu khám phá lại. Spy trong browser thấy 0 lệnh đến hai khóa save. Hai sentinel bytes đi qua traversal giữ nguyên. | [Entry flows](../../planning/evidence/CODE-07/flows.json), [traversal](traversal.json) |

Typecheck và build Vite PASS ở candidate này. 311/311 test PASS. W07/W09 theo VERIFY-02.

| Chủ sở hữu | Bằng chứng tích hợp còn cần |
| --- | --- |
| P2 | AI/giao chiến khi đi qua cụm, kích hoạt quái, clear cadence và khả năng né trong pocket 18D. |
| P3 | Tích hợp wall-hit với đòn thật gồm tie ưu tiên tường, Dash, knockback, ground-cast và LOS theo action. |
| P4 | Chiến đấu Boss thật, khóa phòng 22D và khoảng né hợp lệ cho từng pattern/add. |
| P5 | Entry/save thật, pending/terminal sau reload, nhận thưởng một lần và hành trình nhiều node. |
| P6 | FPS/latency/thermal và Safari/iOS trên thiết bị thật. |

Progress/cửa trong các ca P1 được inject có nhãn. Nghiệm thu chơi thử P1 đang chờ người dùng.
