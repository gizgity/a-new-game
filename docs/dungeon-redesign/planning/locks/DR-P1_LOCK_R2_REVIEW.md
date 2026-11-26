# DR-P1 · Spec rev2 để feedback

Revision 2 · 2026-11-19 · **READY FOR SPEC FEEDBACK**  
[Manifest rev2](DR-P1_LOCK_R2.json) · [Hồ sơ rev1 đã khóa](DR-P1_LOCK.json) · [Bản chơi thử đã duyệt](../../evidence/DR-P1-REV2-PLAYTEST/README.md).

## Phạm vi và nguồn hiệu lực

DR-P1 là dungeon world chạy trong fixture memory-only với di chuyển, collision, camera, khám phá và cửa Boss. Rev2 ghi lại thay đổi từ bản thử đã được người dùng xác nhận “duyệt r” ngày 2026-11-19. Spec lock rev2 ở trạng thái DRAFT. Approval khóa rev2 và nghiệm thu milestone còn chờ. [Phạm vi approval bản thử](../../../combat-v2/tasks/DR-P1-REV2-PLAYTEST.md#nghiệm-thu-bản-thử).

| Phần cần review | Spec hiệu lực cho candidate rev2 | Đối chiếu với bản thử |
| --- | --- | --- |
| Seed và replay | Dungeon mới cấp uint32 khác 0. Cùng identity giữ seed, version và modifier snapshot khi reset/retry. S1 và G2 áp dụng cho schema, roster, budget, placement và lỗi. Generator v3 thay phần dựng mask. | **Mới** đổi seed. **Đặt lại** giữ seed và digest. URL seed tái hiện ca. Fixture giữ identity trong bộ nhớ. [Delta seed](../specs/DR-P1_ASYMMETRIC_RUN_DELTA.md#vòng-đời-seed) · [Browser trace](../../evidence/DR-P1-REV2-PLAYTEST/browser-check.json). |
| Phòng và tuyến | Giữ graph, nhánh kết thúc/loop và allocation G2. Footprint dùng lõi phòng và ba mẫu cánh lệch, cửa 6D và đoạn vào Boss lệch trục. Main route 140–220D qua mask bỏ nhánh, giữ tiêu chí 45–70 pack và hai ngân sách theo member. | Audit 72 mask cho chín roster × tám hướng, 69.712 lượt đặt, reachability và tuyến chính. Test runtime đối chiếu mask/anchor, replay và chặn hai chiều. [Mặt bằng và kiểm toàn tuyến](../specs/DR-P1_ASYMMETRIC_RUN_DELTA.md#mặt-bằng-toàn-tuyến) · [Audit](../../evidence/DR-P1-ROOM-SHAPES-R2/run-audit.json). |
| Camera, ENV, fog và minimap | C2 cùng V7 addendum áp dụng projection, input, lanes, cue priority. Dùng kit modular ART-01 trên mask v3. Wall cutaway 0,18, cửa v3 nguyên độ đục. Fog known theo LOS 7D và maskVersion. Minimap north-up, fit content 96 px trong slot 112 px, glyph/legend lấy PACK V1. | Ảnh sảnh 390 và cửa 320 từ renderer. Ánh xạ bốn hướng, mặt tường và sương có audit thiết kế. Ảnh đông offline dùng pose tĩnh. [Ảnh sảnh thực](../../evidence/DR-P1-REV2-PLAYTEST/mobile-room.png) · [Ảnh cửa thực](../../evidence/DR-P1-REV2-PLAYTEST/mobile-gate.png) · [Audit binding](../../evidence/DR-P1-ROOM-SHAPES-R2/visual-binding-audit.json). |
| Cửa Boss | Giữ bốn state và điều kiện entry của S1. Khi chấp nhận bước qua cửa, engaged chặn hai chiều và đổi LOS trong tick. Frame đầu vẽ vệt chặn. Hai tấm ENV-08 trượt trong 300 ms thời gian presentation rồi ráp vào pose engaged. Pause giữ pose, reset thay scene, clear áp pose cleared ngay. | Chrome touch đi qua ngưỡng, WASD thử bốn hướng, pause/resume và chặn đường quay ra. Ca pending và clear dùng tiến độ fixture. [Motion](../../../combat-v2/tasks/DR-P1-GATE-CLOSE.md) · [Bản thử và thao tác](../../evidence/DR-P1-REV2-PLAYTEST/README.md). |

### Khi các revision mô tả khác nhau

- Rev2 lấy S1 rev4 và các delta đã khóa rev1 làm nền. Với generator v3, [delta phòng rev3](../specs/DR-P1_ASYMMETRIC_RUN_DELTA.md) ưu tiên cho vòng đời seed, mask, port, tuyến, ENV và liên kết fog/minimap. [Catalog canonical](../../evidence/DR-P1-ROOM-SHAPES-R2/run-layout.mjs) ghi tọa độ exact. [G2](../specs/DR-P1_GENERATION_FEASIBILITY.md) giữ graph, roster, budget, slot carrier, retry và attachment. G1 và các mask, ảnh gắn footprint v2 thuộc baseline.
- [Storyboard cửa](../../../combat-v2/tasks/DR-P1-GATE-CLOSE.md) mô tả diễn tiến. Target motion là chính fixture rev2 đã được user duyệt ở C2. Vệt chặn và thời lượng 300 ms thuộc presentation. Collider, LOS và state lấy query/reducer. Manifest pin tài liệu, trace và frame từ bản thử. Các PNG ghi pose tại thời điểm chụp.
- ENV PACK V1 và MINIMAP PACK V1 cung cấp kit, registration và glyph. Các khung ghép concept bất đối xứng là target bố cục. Nguồn renderer là ART-01 cùng Player Q7C. [ENV](../references/DR-P1-VISUAL-PACK/v1/ENV_CONTRACT.md) · [Minimap](../references/DR-P1-VISUAL-PACK/v1/MINIMAP_CONTRACT.md) · [Provenance concept](../../evidence/DR-P1-ROOM-SHAPES-R2/image-provenance.json).

## Coverage và tác động kiểm lại

| Owner / cases S1 | Evidence hiện có | Phần kiểm khi nghiệm thu hoặc tích hợp |
| --- | --- | --- |
| CODE-01/02, VERIFY-01 · W01–05 | Audit design, test 72 mask/anchors và sweep runtime 104 seed. Report VERIFY-01 rev1 giữ làm đối chiếu query/reject/isolation. | Tái kiểm smoke và reject phụ thuộc mask trên rev2 khi chuẩn bị nghiệm thu. P3 kiểm Dash/cast/projectile, P2 kiểm aggro/leash và clearance khi actor di chuyển. |
| CODE-04/05/07, VERIFY-01 · W06/W08 | Audit design LOS/marker qua 72 mask, fixture replay/reset và ca gate/pending/clear. | P5 dùng identity đã lưu qua reload và xử lý atomic entry/retry. P2/P4 kiểm trigger từ combat thật. |
| CODE-03/05/06/07, VERIFY-02 · W07/W09 | Approval C2/PACK V1, khung ghép rev2 đúng tỷ lệ, Chrome touch 320/390, WASD bốn hướng, smoke landscape/tiếng Anh theo report. | Ma trận ảnh và camera đầy đủ rev1 là baseline. Kiểm tiếp các ca rev2 phụ thuộc mask như góc, cutaway và reflow. Thiết bị vật lý, iOS/Safari và cadence né trong combat còn mở theo scope nghiệm thu. |

Các ticket CODE/VERIFY hiện hành giữ kết quả kỹ thuật của revision tương ứng. Bảng trên chỉ ra phần rev2 đã có bằng chứng và phần cần tái kiểm. ART-01 cung cấp kit cho renderer. P4 đánh giá đủ chỗ né khi có pattern Boss/adds. P6 kiểm shell, thiết bị và full run. K-W cung cấp tọa độ, masks, queries, gate và camera cho các mốc đó. [Contract và thứ tự P0](../DR-P0_PLAN.md#5-dependencies-hợp-đồng--tránh-vòng-p2p3p4).

## Bản để đối chiếu

Mở bản thử LAN trên máy cùng mạng khi máy dev đang phục vụ. Có thể dùng bản offline đã bàn giao. Trên touch kéo pad trái. Trên desktop dùng WASD. Đi vào sảnh, rẽ theo hồi tường và xem minimap. Bấm **Mới**, rồi **Đặt lại** sau khi đi một đoạn để so seed và fog. Ở ca cửa seed 808, kéo xuống hoặc bấm S qua ngưỡng rồi thử quay ra. Kỳ vọng cửa báo chặn ngay và hai tấm trượt khớp nhau. Khi feedback, ghi seed, bước gặp vấn đề và thiết bị. [Bản thử LAN](http://192.168.1.3:4180/a-new-game/?playtest=dungeon-p1&seed=808) · [Ca cửa seed 808](http://192.168.1.3:4180/a-new-game/?playtest=dungeon-p1&seed=808&scenario=gate) · [Hướng dẫn và coverage](../../evidence/DR-P1-REV2-PLAYTEST/README.md).
