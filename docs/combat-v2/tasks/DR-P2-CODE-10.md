# DR-P2-CODE-10 — Tích hợp âm thanh chiến đấu trong trận P2

Status: ACCEPTED  
Kind: IMPLEMENT · Revision: 1 · Last updated: 2026-11-24  
Owner approval: DR-P2 rev1, delta âm thanh rev1 và mẫu âm thanh rev2.  
Source request: `$dungeon-planning next`, ngày 2026-11-24.  
Docs read: AGENTS, HANDOFF, MASTER_PLAN, HARNESS, DESIGN_BIBLE, REFERENCE_PROTOCOL, A-H2, WORKFLOW và SPEC_LOCK.

## 1. Kết quả và phạm vi

- Trước: entry `dungeon-p2` im lặng. Sau: nghe thi triển, tiếp xúc A1–A8 và lần Player mất HP từ bước combat thật.
- Scope IN: nguồn cue rev2, metadata nguồn/owner family, điều phối cue, Web Audio và vòng đời entry P2.
- Scope OUT: balance, input gameplay, hình ảnh, nhạc, tiếng quái/Boss riêng, Bình, Lướt, P3, arena, Pages.
- Dependencies: DR-P2-CODE-09 và DR-P2-AUDIO-LOCK-01 hoàn thành.

## 2. Binding và approval

- Baseline [DR-P2 lock rev1](../../dungeon-redesign/planning/locks/DR-P2_LOCK.json), người dùng “Duyệt khóa DR-P2 rev1” ngày 2026-11-23.
- [Delta lock rev1](../../dungeon-redesign/planning/locks/DR-P2_COMBAT_AUDIO_DELTA_R1.json), người dùng “Duyệt khóa delta âm thanh DR-P2 rev1” ngày 2026-11-24. [Đặc tả chính xác](../../dungeon-redesign/planning/specs/DR-P2_COMBAT_AUDIO_DELTA.md).
- [Mẫu rev2](../../dungeon-redesign/planning/references/DR-P2-COMBAT-AUDIO/rev2/README.md), người dùng “ok, duyệt” ngày 2026-11-24. Nguồn tổng hợp gốc CURSEBREAK trong `render.mjs` đã khóa. Giữ đúng cue, biến thể, gain tương đối, nhịp và duck.
- Trước khi sửa source: đã đối chiếu 26 hash của hai bản khóa và 12 WAV của mẫu. Dừng nếu artifact khóa sai hoặc cần thay contract.

## 3. Nghiệm thu

- [x] A1–A8 và hurt dùng đúng commit/hit/family/area, gộp theo cast hoặc emission, kể cả khi cue bị bỏ.
- [x] Trộn cả render đúng thứ tự, giới hạn, cooldown và duck. Dừng tiếng khi pause, draft, map, đổi phòng, ẩn tab, reset, kết thúc.
- [x] Chrome entry thật ở 320/390/844/1440, phím–chuột và touch mô phỏng. Đo phát/dừng trên Web Audio.
- [x] Parity 808/42, entry P3 và arena, typecheck/build/test.

## 4. Thực thi và bàn giao

Runtime gồm `p2AudioCues.ts` đọc output P2, `p2Audio.ts` đóng gói hàng đợi theo render và hai tệp PCM/offset trích từ rev2. Entry fixture nối vòng đời, input chuyển thao tác hợp lệ tới audio và resolver đưa hai trường metadata đã khóa vào output family. Mã ở working tree local.

Technical: PASS. Typecheck, build, 431 test, trace 6.043 bước, cooldown/duck và Chrome bốn viewport. Visual: N/A cho ticket âm thanh. User playtest: ACCEPTED theo “ok, duyệt” ngày 2026-11-24 trên bản `audio-r2`. Loa điện thoại và Safari/iOS chưa được xác minh riêng. [Bằng chứng kỹ thuật](../../dungeon-redesign/evidence/DR-P2-CODE-10/README.md) · [Biên bản nghiệm thu](../../dungeon-redesign/evidence/DR-P2-CODE-10/ACCEPTANCE.json).

NEXT ACTION: Khi người dùng giao lượt `next`, xử lý phần VFX rev2 còn mở trong hồ sơ DR-P2.
