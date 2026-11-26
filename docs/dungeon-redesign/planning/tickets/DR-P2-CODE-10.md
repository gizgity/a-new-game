# DR-P2-CODE-10 — Tích hợp âm thanh chiến đấu vào entry P2

Parent milestone: DR-P2
Kind: CODE
Status: ACCEPTED
Revision: 1
Lock binding: [DR-P2 rev1](../locks/DR-P2_LOCK.json) · [Audio delta rev1 LOCKED](../locks/DR-P2_COMBAT_AUDIO_DELTA_R1.json)
Execution card: [DR-P2-CODE-10](../../../combat-v2/tasks/DR-P2-CODE-10.md)

## Kết quả

Entry `?playtest=dungeon-p2` phát tiếng thực thi và tiếp xúc cho A1–A8 cùng tiếng Player mất HP theo dữ liệu trận. Dùng [đặc tả âm thanh đã khóa](../specs/DR-P2_COMBAT_AUDIO_DELTA.md) và [nguồn mẫu rev2 đã duyệt](../references/DR-P2-COMBAT-AUDIO/rev2/APPROVAL_R2.json). Phạm vi là audio của entry P2.

## Thực hiện

- Trước khi sửa source, tạo execution card A-H2 và đối chiếu hash trong hai bản khóa.
- Trích cue riêng và biến thể từ nguồn rev2. Nối vào `DungeonP2Run.step()`, gộp cue theo cast và từng phát A8, ưu tiên `hurt` và áp dụng ngân sách cho cả render.
- Nối mở khóa audio từ thao tác hợp lệ, dừng âm theo vòng đời P2 và kiểm đầu vào desktop, touch. Kiểm parity của gameplay và các entry còn lại theo đặc tả.

## Bàn giao

Ghi bằng chứng thực thi vào `docs/dungeon-redesign/evidence/DR-P2-CODE-10/`, gồm trace cue, ngân sách, vòng đời, parity và hướng dẫn nghe thử trong trận. Kiểm build, typecheck, test và các ca Chrome trong đặc tả. Độ rõ trên loa máy thật thuộc lượt nghiệm thu.

## Kết quả 2026-11-24

**Technical PASS · USER PLAYTEST ACCEPTED.** Người dùng xác nhận “ok, duyệt” ngày 2026-11-24 cho âm thanh tích hợp trên bản `audio-r2`. 16 cue × 3 biến thể bám nguồn rev2, trace gameplay 808/42 khớp trước/sau qua 6.043 tick, Web Audio phát/dừng ở bốn viewport. Typecheck/build và 431 test đạt. [Biên bản nghiệm thu](../../evidence/DR-P2-CODE-10/ACCEPTANCE.json) · [Bằng chứng kỹ thuật](../../evidence/DR-P2-CODE-10/README.md).
