# DR-P2 · Tăng độ rõ của phản ứng thân quái

2026-11-23. Người dùng thấy ánh ngà khó đọc khi quái đông và yêu cầu nhấn rõ va chạm hơn. Tinh chỉnh trên hiệu ứng thân quái đã duyệt ở rev1. Kéo dài phần sáng mạnh lên 58 ms, rồi mờ dần đến 190 ms. Nhịp giật bắt đầu ngay khi trừ HP, đạt đỉnh gần 34 ms và trả thân về vị trí vẽ ban đầu. [Bản chơi mới trên Wi-Fi](http://192.168.1.4:4173/a-new-game/?playtest=dungeon-p2&lang=vi&v=hit-brighter).

Chrome phát lại đúng các đòn seed 808/42 ở bốn kích thước. Sau 50 ms, cả 16 thân bị Chấn nổ vẫn hiện ánh ngà rõ. Cả 16 số sát thương xuất hiện trong diễn tiến tiếp theo. Fallback Canvas và pause/reset đạt. Build, typecheck và 431 test đạt. HTTP Wi-Fi trả đúng index `1f99f248c4b3` và module P2 `3064d43f9c06`. Chưa xác nhận độ rõ hoặc FPS trên thiết bị thật. [50 ms sau đòn nổ](M390-blast-50ms.webp) · [Chém trong bầy](M390-slice.webp) · [Trace WebGL](browser.json) · [Trace Canvas](canvas.json).
