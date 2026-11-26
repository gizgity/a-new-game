# DR-P1-GATE-CLOSE — Chuyển động đóng cửa Boss

Status: APPROVED IN SPEC PLAYTEST REV2  
Kind: DESIGN  
Revision: 1 · 2026-11-19  
Owner approval: “duyệt r”, 2026-11-19, trong phạm vi [bản thử spec rev2](DR-P1-REV2-PLAYTEST.md#nghiệm-thu-bản-thử).  
Source: phản hồi playtest DR-P1 ngày 2026-11-19, “cửa đóng chưa có animation”.

## Outcome

Khi Player đi qua ngưỡng, người chơi đọc được cửa đang chuyển động rồi hai chốt khóa khớp vào nhau. Rev1 nhận trạng thái `engaged` và đổi ngay texture. Cửa đóng có silhouette riêng, phần chuyển động giữa hai tư thế chưa được tác giả hóa. [Renderer nguồn](../../../src/game/dungeon/environment.ts) · [Ảnh cửa đã đóng](../../dungeon-redesign/planning/evidence/CODE-07/scenario-gate.png) · [Bốn trạng thái đã khóa](../../dungeon-redesign/planning/references/DR-P1-VISUAL-PACK/v1/ENV_CONTRACT.md#4-gate-states-và-occlusion).

## Storyboard candidate rev1

| Nhịp | Khung hình cần đọc |
| --- | --- |
| Player vừa qua ngưỡng | Vệt chốt nổi hiện ngay ngang ngưỡng. Đây là dấu hiệu lối quay ra đã bị chặn cùng tick chuyển `engaged`. |
| Khoảng 0,3 giây để thử hình | Hai tấm trượt từ hai trụ vào giữa. Giữ dáng serrated interlock của trạng thái `engaged` từ ENV PACK V1. |
| Chốt chạm nhau | Hai tấm khớp vào nhau và giữ tư thế `engaged` đã duyệt. Khi chuyển sang `cleared`, hình cửa phản ánh trạng thái `cleared`. |

Phạm vi trình duyệt hình ảnh là `open → engaged`. Thời lượng chỉ thuộc presentation. State `engaged`, collider, LOS và điều kiện qua cửa vẫn chuyển trong tick hiện có. Dấu hiệu chắn lối phải đọc được ngay ở frame đầu. Bốn hướng cần khớp ngưỡng và trụ. Pause giữ pose hiện thời. Reset/reentry hủy chuyển động đang chạy, và state `cleared` đến giữa chừng phải dừng animation đóng.

## Tiêu chí khóa lại

Storyboard hoặc clip concept ở đúng zoom C2 với hai hướng cửa đối xứng và hai hướng vuông góc. Người xem nhận ra lúc trượt và lúc chốt khớp ở touch 320/390 và desktop. So với ca gate của bản P1 hiện tại. Kiểm Player/cue vẫn đọc rõ ở cửa và frame đầu không gợi lối qua được. Khi tích hợp phải kiểm collision hai chiều, state, reset, pause và bỏ qua animation cũ khi đổi state. Chờ duyệt target chuyển động trước production.

User ngày 2026-11-19 giao đưa chuyển động vào bản thử spec và duyệt bản thử. Motion 300 ms dùng art ENV-08 đã đăng ký. Cửa báo chặn cùng frame engaged, chuyển động dừng khi pause, reset hoặc clear. [Runtime và cách thử bốn hướng](../../dungeon-redesign/evidence/DR-P1-REV2-PLAYTEST/README.md).
