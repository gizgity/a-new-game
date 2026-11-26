# DR-P1 — Placement input / roster hình học

Revision: **2 · 2026-11-16 · G2 DELTA BINDING — PROPOSED, NOT LOCKED**.
Owner: [SPEC-02](../tickets/DR-P1-SPEC-02.md), execution [A-H2 card](../../../combat-v2/tasks/DR-P1-SPEC-02.md).
Consumer: SPEC-03 (feasibility), rồi CODE-01/02/07 sau lock; P2 tiếp nhận cùng dữ liệu.

**Delta SPEC-03:** [generation rev1](DR-P1_GENERATION_FEASIBILITY.md)§2/4 thay duy nhất placement draws/hex-circular construction ở§4 phần placement/§5 dưới đây bằng82slot carrier và actual-disc unions. §3 roster/radii/IDs/weights/D06/encounters order giữ nguyên; payload mới dùng `placementSpecRevision=2`, generatorVersion2. CSV `leader` boolean là annotation tương đương `position=leader/escort`, không API runtime khác. [Rev1 nguyên bytes](DR-P1_PLACEMENT_INPUT_R1_HISTORY.md) giữ toàn bộ input/finding PL-FIT-01 cũ; §5/6.2 phía dưới là **G1 historical construction/failure**, không active algorithm hoặc blocker G2 đã có worksheet. Sự điều chỉnh dependency trong SPEC-03 là design-only, không thực hiện lại task SPEC-02 hoặc tự approve baseline.

## 1. Phạm vi và quyền

Một contract dữ liệu để P1 tính placement/budgets ngay trước lock, không chờ AI/combat P2. R01/R05–07/R09 tại [Review V1](../../REVIEW_V1.md), user `all y`/C09, là baseline đã duyệt; [S1 rev3](DR-P1_WORLD.md)§3/10 và mọi chi tiết bổ sung dưới đây **PROPOSED** tới lock P1. Next chỉ giao thực hiện design; không tự approval contract, milestone, visual hoặc playtest. User cho số tương đối ở SPEC-01 không miễn arithmetic/feasibility/lock ở đây.

Giữ `D=32 world px`, base8–18escorts+1leader, N theo ba chặng45–55/50–60/55–70, cụm2–3bầy, gap3–6D, budgets R06. Không thay collider/AI/runtime/art/save, giảm N/escorts để fit, tăng pocket hoặc thay Bible/DDR. Các bảng dưới là **worked input**, không map đã sinh, screenshot hoặc kết quả runtime/seed808.

## 2. Audit nguồn và collider

Hash dưới đây là SHA256 của UTF-8 với CRLF→LF; audit local source2026-11-16. Review tại `cc6f54c` có hash `e604c6eb353beabc3deb45bed0a0cdccaaaf4036459857602460a7ba3375f713`; diff với bản hiện tại chỉ thêm banner C09, không đổi số R01–12.

| Nguồn | LF SHA256 |
| --- | --- |
| [Review V1](../../REVIEW_V1.md) hiện tại | `a3042a3fa81d5bd32ef2b4fc222a4296d6ed3ab4b66c3bdd5b5158255f544154` |
| [S1 rev3 snapshot](DR-P1_WORLD_R3_HISTORY.md) | `97b27f75ab2529b0d07fe115db5b29893f12f0c44b53976c179a6927c083304a` |
| [combat.ts](../../../../src/game/combat.ts) | `b0c3fb581c38eb60cd952a8946ca8ddb17d54cc3c32e891181d7b0106a436623` |
| [movement.ts](../../../../src/game/movement.ts) | `8998dc518fe81dd2d6ea430a6e51f43989a54903d1f2a669c7f6a1e389d766dd` |
| [balance.ts](../../../../src/game/config/balance.ts) | `ab24f21592042464baa528f5cc0e63aa56ee3b37e8035bfe1fbdf9160babed0a` |
| [Draft.ts](../../../../src/game/Draft.ts) | `90d036d4865f20148929767f5be77585cfdad456510bffc8057262ec5e2ed47a` |
| [run.ts](../../../../src/game/run.ts) | `50c4e884f9ec59880c774c810ff25b583cbce7564073b4f783479b41c6b0e4bd` |

Source search: `rg` trên `src/game/**/*.ts` cho radius/Radius/collision/targetRadius, rồi đọc body collision, spawn/clamp, damage queries và separation. Không suy kích thước từ sprite/VFX.

| Call site đã đọc trong combat.ts (line tại audit) | Ý nghĩa thực tế / không được nhầm |
| --- | --- |
| L37–45 `Enemy` | Chỉ kind/position/state, không radius/rarity/pack/home hiện hữu; không có sẵn roster dungeon để copy |
| L60–64;276/281/547/716/727/807 | `clampPosition` mặc định radius Player16 cho cả một số enemy; là arena edge clamp, không chứng minh mọi enemy radius16 |
| L630–645 `separateBodies` | Player16 + enemy body: Boss32, Bulwark22, Grunt/Archer/Volatile14; bỏ actor chết và một số leap states |
| L426;668 | Melee/phantom slash range cộng Boss30 hoặc non-Boss14, không là physical collider theo role |
| L613–614;907 | Hostile projectile kiểm Player16+4; `4` là padding projectile query, không tăng Player collider |
| L916 | Friendly projectile segment kiểm Boss34/Bulwark24/khác18, khác body32/22/14; không lấy làm placement radius |
| L799–807 | Separation soft khi center distance<32, không kiểm tổng body radii; không bảo đảm spawn không overlap |
| L812;885 | Leap target clamp Boss32/khác14, Boss movement clamp32; khác default edge clamp |
| L622–626;754/757/856;1006/1047 | Attack/explosion/cone/area radii hoặc center-distance hit, không body collider |

`movement.ts`L2/16 pin Player16 và arena inset; `balance.ts` có attack/area/leap/chain radii, không bảng body theo rarity. `run.ts` spawn theo arena/wave, không placement roster dungeon. `DraftRandom.next` có xorshift13/17/5, uint32/2^32 như S1; không dùng newDraftSeed/clock/crypto trong generation.

**Candidate collider contract để lock, không thay runtime ở lượt này:**

| Vị trí / role | radius world px / D | Nguồn và trạng thái |
| --- | --- | --- |
| Player |16 /0.5 | R01/R09; runtime movement/body collision, baseline |
| Escort white hoặc blue: Grunt/Archer/Volatile |14 /0.4375 | PROPOSED pin từ body collision L635; blue giữ role radius, không nhân HP thành size |
| Escort white hoặc blue: Bulwark |22 /0.6875 | PROPOSED pin từ body collision L635; không dùng melee14/projectile24 |
| Leader white / blue / amber, mọi role hợp lệ |20/22/26 /0.625/0.6875/0.8125 | R07 đã duyệt; override role radius, kể cả white Bulwark20. Dungeon leader chưa có runtime; không gọi đó là số cũ của combat.ts |
| Boss / Boss adds | Không đưa vào roster/envelope/denominator này | R07/R08, room/adds-safe thuộc S1/P4; Boss body32 lịch sử không tự khóa Boss dungeon |

R05 D01/02/03/05/12 và R09 HP/damage/Asc không nhân collider: D05 chỉ monster **attack area**, D03 speed, các hệ số HP không scale thân. Rarity leader dùng đúng bảng20/22/26. Khi P2 tích hợp phải phân biệt body/movement/target hit shapes; contract này không đổi damage resolver hoặc leap vulnerability.

## 3. Snapshot, phân bổ integer và schema

### 3.1 Input / rounding — tất cả chi tiết mới PROPOSED

Input là identity S1 (`worldSpecVersion=1,generatorVersion=1,nodeId,mapSeed,depth,ascension,modifierSnapshotId`) cùng **immutable modifier values thật**, không chỉ snapshot ID. R05 modifier đã nhận giữ mức lúc nhận; không nhân lại strength theo depth hiện tại. Không parse text đã round một chữ số. Giá trị bonus dùng số hữu tỷ canonical `numerator/denominator` chính xác từ giá trị snapshot, denominator>0, numerator nguyên không âm; cộng/clamp hữu tỷ trước khi round số lượng. Đây là biểu diễn contract, không framework/storage schema mới; P5 chuyển adapter sau này, không lượng tử hóa lại mod.

1. N lấy draw đầu anchors attempt0 theo S1/range depth; không draw lại trong encounters. P1 fixture có thể inject N để kiểm đầu mút nhưng phải ghi **worked fixture**, không giả kết quả seed. Production không override N đã roll.
2. Cộng bonus rarity: `B = baseBlue + 2×Asc + clamp(sumD07,0,15)` điểm%; `A = baseAmber + 0.5×Asc + clamp(sumD08,0,6)`; `W=100−B−A`. Base R06 theo depth; không nhân liên tiếp. R05 D07 mở từ3/D08 từ5: snapshot phải có provenance depth nhận và roll hợp lệ; không tự roll/cho cap trước mở. Reject không clamp âm/NaN/unknown mod thành hợp lệ; clamp chỉ bucket totals đúng R05.
3. Hamilton: quota `N×rate/100`, lấy floor từng rarity; tính dư **một lần** `N−sum(floors)`, cộng1 cho remainder lớn nhất tới hết dư. Ties theo **amber→blue→white**. Dùng so sánh hữu tỷ chính xác, không epsilon/floating tie. Chỉ 3nhóm và tổng rate100 nên dư0–2; tổng count đúng N, không hardcode ít nhất1rare.
4. Tạo pack IDs `p000…p(N−1)` trước gán location. Shuffle IDs (§4), assign các block white rồi blue rồi amber theo integer counts. Không ép elite vào main bằng reroll; S1 relocation xử lý budget.
5. Từ depth3: số amber packs có **toàn bộ escorts blue** là `K=floor((12×amberCount+50)/100)` (half-up của12%). Depth1–2 K=0. Chọn K từ shuffle amber IDs; các amber còn lại escorts white. Không đổi leader/escort count. `amberCount=4→K0`, `5→1`, `9→1`; tỷ lệ12% là xấp xỉ sau integer, không min1/map hoặc roll riêng mỗi member.
6. Với từng pack, roll `baseEscorts` integer uniform8…18. `d=clamp(sumD06,0,35%)`; **PROPOSED floor một lần**: `E=floor(baseEscorts×(1+d))`, rồi tạo member IDs. Chọn floor để số hộ tống không vượt cap tăng35% do rounding; không floor mỗi mod/node, không round sau role assignment. Ví dụ base8, d6%=8 (không ép +1); d35%=10; base18,d35%=24. R05 chưa chốt hướng round; floor là chi tiết cần review P1, không baseline đã user duyệt. Không tăng leader/N, không spawn bù.
7. Leader role uniform `Grunt/Archer/Bulwark`; Volatile bị cấm. Escort count caps dựa **E sau D06**: Archer≤floor(E/4), Volatile≤floor(3E/20), Bulwark≤floor(E/10). Draw integer riêng mỗi count từ0…cap, còn lại Grunt. Đặt cap floor không vượt khoảng25/15/10% R07; Grunt luôn≥50%, có thể100%. Không ép mọi pack có đủ bốn role. Shuffle role multiset rồi gán member index; đây là distribution PROPOSED, không tune AI/HP/damage.

Ví dụ D06 một lần: base18 có hai bonus10%+10% → floor21.6=21; không lần lượt floor19.8=19 rồi floor20.9=20. Sum40%→cap35%→24. Base8cap→10; role maxima tương ứng E8:`G5/A2/V1/B0`, E10:`G6/A2/V1/B1`, E18:`G10/A4/V2/B2`, E24:`G13/A6/V3/B2`. Các hàng maxima là cực trị hợp lệ, không quota spawn.

### 3.2 Immutable payload / identity

| Record | Trường bắt buộc / invariant |
| --- | --- |
| RosterSnapshot | identity, `placementSpecRevision=1`, base rates, effective rational bonuses/caps + source mod entries, N, encounter seed/draw count, sorted packs, total members/killWeight/eliteUnits, roster digest |
| Pack | `packId`, leader rarity, `baseEscorts`, `escortCount`, `blueEscortPack`, role counts, sorted members, pack weights; `homeRegionId/clusterId` chỉ gán sau allocation/relocation |
| Member | `memberId=packId+'/m'+index3digits`, index0 leader,1…E escorts; `position=leader/escort`, role, rarity, radiusPx, killWeight, eliteUnits, spec source. IDs không chứa `|`; không role/region/camera trong ID |
| Frozen placement input | roster digest + S1 geometry/layout digest; allocation digest (sorted packId→homeRegionId/clusterId), cluster order/adjacency from S1/SPEC-03, local member offsets/envelopes; cluster IDs ASCII không chứa `\|` để seed serialization không nhập nhằng; tách khỏi position attempt |
| Position attempt | attempt0…15, anchors seed, sorted clusters/pack/member IDs, cluster center/yaw, pack center/yaw, world member positions, envelopes, clearance/gap evidence hoặc structured reason; không HP/life/kill/save |

Gán IDs sau E đã round, trước role/member annotation; role multiset gán theo index tăng. Mảng và serialization sắp lexicographic ASCII IDs; integers base10, rational tối giản, không locale/device. Digest là SHA256 UTF-8 JSON canonical với object keys ASCII tăng, array IDs tăng, không whitespace; **roster digest không gồm home/position/attempt**, allocation digest không gồm position. Geometry/positions float không trộn vào roster digest; comparison geometry theo chuẩn S1/SPEC-03 khi khóa. Không tự coi có hash là có evidence.

Home có thể đổi duy nhất ở S1 pre-placement relocation; packId/memberId/role/rarity/radius/weights không đổi. Sau freeze, retry positions/resize/device/locale/reset cùng identity không đổi home/cluster hoặc denominators. P2 runtime chết/chase/leash không sửa home hoặc tổng ban đầu.

### 3.3 Weights và budgets

Member white/blue/amber có `killWeight=1/3/8` theo **member rarity**, không nhân HP/damage. `eliteUnits` nguyên tenths: white0; blue **leader10**, amber leader30, blue escort1. Amber escort không hợp lệ. Pack/region/map là tổng các member, không gán trọng số trung bình hoặc đếm lại từ renderer.

Với Eescorts, blueEscortPack c=0/1: `packKill = leaderWeight + E×(c?3:1)`; `packElite = leaderElite + (c?E:0)`. Boss/adds/cleanup không tham gia mọi tổng; leader chết không xóa phần escort còn sống hoặc đổi denominator. Earned là tổng distinct member kill IDs do P2 xác thực, không do P1 fixture giả sự kiện.

Main route PASS khi `100×mainKill≥80×totalKill` và `100×mainElite≥45×totalElite`, cả tổng>0; optional≤20%kill. Threshold kill mở Boss: `100×earnedKill≥75×totalKill`; draft: `100×earnedElite≥45×totalElite`, max1. Không round % UI để gate, không đồng nhất hai thanh. P1 chỉ kiểm static budgets/fixture commands đúng W-I04, chưa combat events.

## 4. Deterministic draw order / retry contract

Định `H` là FNV-1a32 UTF-8/imul với zero→0x9e3779b9 và `U` là xorshift32 S1. Integer `I(a,b)=a+floor(U×(b−a+1))`, **vẫn consume1draw nếu a=b**. Shuffle Fisher–Yates i=L−1…1, swap i với I(0,i); L≤1 không draw. Không dựa sort comparator ngẫu nhiên.

**Roster** từ `H('dr-world-v1|<mapSeed>|encounters|0')`, một stream chỉ chạy một lần:

1. Shuffle toàn Npack IDs (N−1draw); gán rarity blocks theo §3.
2. Shuffle amber IDs sorted (Acount−1draw nếu Acount>1) **kể cả K=0**; chọn firstK. Depth1–2 vẫn shuffle, K0; số draw không phụ thuộc renderer.
3. Từng pack ID tăng: baseEscorts1draw → D06floor (0draw) → leaderRole1draw → Archer/Volatile/Bulwark counts theo đúng thứ tự (3draw, kể cả cap0) → shuffle Eescort roles (E−1draw). Pack dùng tổng `E+4`draw. Tạo `m000…mE`, annotate; không affix/passive draw trong stream này.
4. P2 bổ sung affix/passive trong stream tách keyed identity/packId theo contract P2 được duyệt; không insert draw làm dịch roster này. Seed IDs không tự tạo affix/combat trước scope.

**Placement**, sau S1 relocation + grouping đã freeze:

- Attempt a0…15 tạo `anchorSeed=H('dr-world-v1|<mapSeed>|anchors|<a>')`. Consume draw đầu: chỉ attempt0 dùng quyết N, attempt khác discard, không roll lại N.
- Cluster IDs sorted: lấy2draw center angle/radius theo S1 availableRadius (negative fail trước sampling), rồi1draw cluster yaw=2πU. Không tìm candidate/inner retry. Pack/member local construction §5 cố định, không shuffle lại.
- Pack yaw dùng subseed `H('dr-place-v1|<anchorSeed>|<clusterId>|<leaderMemberId>')`, **1draw U**; cộng cluster yaw. Member subseed cùng chuỗi với memberId; escort dùng **0draw**, offset hex xác định bằng index, không jitter. Leader offset0; không cần random per-member để có contract đầy đủ. Tất cả derived seed là từ anchors attempt seed, không gọi encounters hoặc tiêu thêm draw của center stream.
- Validate toàn attempt; member/wall/spacing fail bỏ **toàn bộ positions** và sang a+1. Input/composition/budget/invalid grouping fail ngay trước placement. N/roster/weights/home/cluster giữ nguyên; không sửa bán kính/offset spacing để chữa. Hết16attempt trả lỗi S1 kèm identity/stage/reason/a.
- Không RNG trong renderer/culling/locale/device hoặc UI; trace seed/draw count/snapshot digests để CODE/VERIFY kiểm, không gọi Date.now/Math.random/newDraftSeed.

## 5. Offset construction / envelopes — candidate có thể bị feasibility bác

Đơn vị các công thức dưới là world px; trigonometry dùng radians. Clearance kỹ thuật **c=2px PROPOSED**, lớn hơn epsilon S1=0.01px, không tăng hitbox/damage. Đây là clearance spawn tĩnh, không áp ép actor lúc combat.

### 5.1 Pack

Leader ở(0,0), radius rL; `rE=max(radius escorts)`, `s=max(2rE+c,rL+rE+c)`. Lấy Eô khác origin trên hex lattice `(x,y)=(s(q+r/2),s√3×r/2)` với q,r nguyên, sort **q²+qr+r² tăng, rồi q tăng, rồi r tăng**; gán lần lượt escort member IDs tăng. Duyệt đủ ô cho E≤24; không truncation phụ thuộc viewport. Radius query dùng từng member thật, s dùng max bảo thủ; không giả leader cũng radius escort.

Khoảng cách hai ô khác nhau≥s. Leader/escort≥s≥rL+rE+c; escort/escort≥s≥2rE+c. Vì vậy mọi pair clearance≥2px trước/sau rotation và mirror; sai số nhỏ kiểm với epsilon0.01, không dùng epsilon để nhận overlap thật.

Pack envelope circle tâm anchor: `R=max(rL,max_i(hypot(offset_i)+r_i))`. Có thể dùng conservative bound `Rbound=max(rL,s√hMax+rE)` để tính trước; **hMax của E8/10/12=3, E13…18=4, E19…24=7**. Seal stores actual offsets/radii và cả R/Rbound; placement sampler dùng Rbound, không hạ bound theo các hàng mean. Tight envelope/algorithm khác cần revision/delta, không code tự tối ưu để fit.

### 5.2 Cluster 2 hoặc3packs

Sort packs theo packId, đặt `R*=max(pack Rbound)` và `L=2R*+c`. Pair: centers `(−L/2,0),(L/2,0)`. Triple: tâm các đỉnh tam giác đều bán kính `L/√3`, góc0/120/240° theo ID tăng. Rotate toàn group bằng cluster yaw; rotate offsets mỗi pack bằng pack yaw (§4). Pairwise center distance L, nên pack envelopes không overlap, collider giữa packs cũng cách≥c. Không dùng actor radius trung bình.

Envelope cluster chính xác là union các pack envelope discs; sampler dùng circle tâm cluster center với `Rc=max_j(hypot(packOffset_j)+Rbound_j)`. Upper bounds pair `2R*+c/2`; triple `R*+(2R*+c)/√3`. Union/AABB sau rotation lấy center±radius của từng disc; không xoay AABB cũ rồi coi nhỏ đi. Mirror/rotation fixture S1 biến cả center/offset, không scale radii.

World member `C + rotate(clusterYaw,packOffset) + rotate(clusterYaw+packLocalYaw,memberOffset)`. Với envelope/roster đã pin, SPEC-03 tính được từng tọa độ mà không cần AI. Roster/collider không reroll khi một cluster không fit.

### 5.3 Wall / gap / path validation

- Toàn disc envelope phải trong walkable region và không solid/closed gate; cell mask dùng **all-cell** rasterization S1, không chỉ circle liên tục hay test center. `availableRadius=pocketRadius−Rc`; continuous nonnegative chỉ điều kiện cần, không chứng minh mask fit hoặc nhiều clusters cùng pocket.
- Kiểm lại từng member pair/world disc, envelope disjoint, wall clearance≥epsilon và route đi được với Player16/các actor radius thật. Giữ entry safe6D, không pack ở entry/Boss/corridor; không kéo thành hàng pack đơn để qua test.
- Gap3–6D là shortest free path giữa **hai boundary cluster envelope unions** trên region/route adjacency do SPEC-03 pin, trong walkable sau clearance Player16, không dùng center-distance/pocket-distance. Nếu circles bảo thủ quá rộng, không đo lại bằng circle nhỏ không có proof; tính union thật hoặc báo conflict/revision. Khi segment gần nhất không chạm wall và nằm trong free domain, circle pair gap=`distance(C1,C2)−Rc1−Rc2`; có vật cản/loop phải path query, không cộng Euclidean qua wall. Adjacent within-pocket và along-route đều phải kiểm; không yêu cầu gap cho hai clusters không là tiếp nối route nhưng vẫn cần không overlap.
- Shortest path còn phải được tính qua corridor nối đúng region, không đi tắt qua Boss/closed gate hoặc nhầm optional loop thành tuyến chính. SPEC-03 ghi adjacency/endpoints/path length và min margin cụ thể, không lấy cả tổng diện tích để PASS.

## 6. Worked cases và kiểm số

### 6.1 Counts / rarity / denominators

Mọi pack trong mỗi hàng có cùng baseEscorts để kiểm biên; đây là **input extrema**, không tuyên bố các seed sinh đúng một roster như vậy. Mod column là `D06%/D07pp/D08pp` effective sau cap. Hàng cap cuối là stress snapshot tại depth9, chưa chứng minh hành trình P5 cụ thể đã roll được toàn cap; không cấp cap ở depth1. Các hàng zero mod cô lập arithmetic, không node production hợp lệ R05.

| Depth | N | Asc | Mod | Base→E | Rates W/B/A % | Counts W/B/A | K blue-escort packs | Members | Kill | EliteUnits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|1|45|0|0/0/0|8→8|87/10/3|39/5/1|0|405|422|80|
|2|55|1|0/0/0|18→18|84.5/12/3.5|46/7/2|0|1045|1073|130|
|3|55|2|0/0/0|8→8|82/14/4|45/8/2|0|495|525|140|
|4|50|3|0/0/0|18→18|74.5/20/5.5|37/10/3|0|950|991|190|
|5|60|4|0/0/0|8→8|72/22/6|43/13/4|0|540|594|250|
|6|60|0|0/0/0|18→18|82/14/4|49/8/3|0|1140|1177|170|
|7|55|2|0/0/0|8→8|72/22/6|40/12/3|0|495|540|210|
|8|70|3|0/0/0|18→18|69.5/24/6.5|49/17/4|0|1330|1392|290|
|9|70|4|0/0/0|18→18|67/26/7|47/18/5|1|1330|1437|348|
|9|70|4|35/15/6|8→10|46/41/13|32/29/9|1|770|911|570|
|9|70|4|35/15/6|18→24|46/41/13|32/29/9|1|1750|1919|584|

Proof cases: N45 quotas39.15/4.5/1.35→39/5/1; N70cap quotas32.2/28.7/9.1→32/29/9. Tie test N50,A0,depth1:43.5/5/1.5→43/5/2 theo amber tie priority (không44/5/1). Members N×(E+1); pre-D06 upper70×19=1330, cap70×25=1750; đây **toàn map**, không active/camera cap80–120.

N70cap breakdown:32white packs×25kill=800;29blue×27=783;8amber ordinary×32=256;1amber-blue-escort×80=80; tổng1919. Elite290+270+24=584. Draft cần ceil(0.45×584)=263units; Boss cần ceil(0.75×1919)=1440kill-weight, không1440kills.

Example pack `p069` amber/blue-escort,E24: `p069/m000` leader Grunt,r26,kill8,elite30; `m001…m024` escorts blue (valid maxima G13/A6/V3/B2), từng Grunt/Archer/Volatile r14/Bulwark r22,kill3,elite1. Pack25members/80kill/54elite. Member IDs không đổi dù chuyển optional→main, rotation/retry hoặc leader chết.

**Arithmetic budget examples, chưa coordinate fit:** N45 entry case, chọn7optional packs white E8: optionalKill63,total422; main359/422≥80%, mainElite80/80. N70cap chọn10optional white E24: optional250,total1919; main1669≥1535.2 (integer tối thiểu1536), mainElite584/584. S1 M38/O7 và M60/O10 có thể chứa các sets này; đây existence về weights, không claim initial seed allocation/both route geometry PASS. SPEC-03 phải ghi bảng trước/sau relocation thật, không dùng ví dụ này thay evidence.

### 6.2 Envelope extrema

Các hàng dùng role maxima§3; tính bằng bounds, không bán kính sprite. Pair/triple đều giả mỗi pack có cùng worst Rbound để stress conservative construction. Số hiển thị6chữ số chỉ để đọc; formulas mới là expected exact values, không round để xét fit.

| E | rL | rE | s | Rbound px | Pack D | Pair cluster D | Triple cluster D |
| --- | --- | --- | --- | --- | --- | --- | --- |
|8|20|14|36|76.353829|2.386057|4.803364|5.177323|
|8|26|14|42|86.746134|2.710817|5.452883|5.877083|
|10|26|22|50|108.602540|3.393829|6.818909|7.348770|
|18|20|22|46|114.000000|3.562500|7.156250|7.712205|
|18|26|22|50|122.000000|3.812500|7.656250|8.250880|
|24|26|22|50|154.287566|4.821486|9.674223|10.424944|

**PL-FIT-01 — finding thật, chưa closure:** S1 fixture pocket radius9D. Candidate pair/triple worst E24 amber có enclosing circle9.674223/10.424944D, khiến sampler `availableRadius<0` ngay trước grid/walls/multiple clusters/gap. Không thể gắn PASS cho candidate này hoặc “retry16sẽ được”. Đây FAIL của **construction/bound này trong pocket9D**, chưa là chứng minh mọi packing hợp lệ R06 đều vô nghiệm. Cả các hàng Rc<9 cũng chưa chứng minh n7/n8packs cùng pocket hoặc gap3–6D.

Owner closure [SPEC-03](../tickets/DR-P1-SPEC-03.md): dùng contract này tính tọa độ/union/mask và cả allocation/role/rarity/D06 matrix, chỉ ra actual-fit hoặc conflict cụ thể. Nếu phải sửa construction, thêm revision/delta SPEC-02 và đối chiếu baseline trước lock; nếu phải đổi count/gap/pocket/collider baseline, trình user quyết định đúng scope. Không tự nới world/giảm bầy hoặc gọi Atlas waiver thay feasibility. Không mở production/lock khi finding chưa xử lý.

## 7. Validation / fail rules / bàn giao

| Stage | Invalid / expected reason |
| --- | --- |
| Input | seed0/NaN/depth ngoài1…9/Asc ngoài0…4/missing actual mod snapshot hoặc provenance: `INVALID_IDENTITY` / `INVALID_MODIFIER_SNAPSHOT`; không lấy cap/round text UI để bù |
| Roster | N ngoài depth range; E không đúng single floor8…24; role cap/Volatile leader/blue escort ngoài amber hoặc trước depth3; duplicate IDs; wrong radius/rarity/weights: `INVALID_ROSTER`, fail trước positions |
| Annotation/allocation | sum member≠pack≠region≠map; totalElite0; missing home/cluster; region n1; relocation không đạt budgets: reason theo S1 `BUDGET_UNANNOTATED` / `INVALID_ALLOCATION` / `BUDGET_UNSATISFIED`, không roll lại roster |
| Placement | negative availableRadius, wall/member/envelope overlap, entry/gate blocked, gap ngoài3…6D: `ENVELOPE_OVERFLOW` / `WALL_CLEARANCE` / `MEMBER_OVERLAP` / `CLUSTER_OVERLAP` / `ENTRY_BLOCKED` / `CLUSTER_GAP`, một attempt fail→a+1, fixed snapshots |
| Finish | attempt15 fail→`GENERATION_FAILED` với last reason; canonical roster/allocation đổi giữa attempts hoặc từ device: `SNAPSHOT_MUTATED`, fail ngay, không entry commit/refill/save |

Enums ở đây là candidate reason strings cho spec; không API/runtime đã tồn tại. Code không được tự gộp collider/hitbox hoặc bỏ strict input để vượt tests.

Docs validation2026-11-16:7source hashes+diff Review baseline PASS;11roster rows/tie/4D06 examples/2draw-count cases PASS;408constructed pack cases (E8…24×3leader radii×2role orders×4rotations),60,384member-pair checks PASS, min clearance2px với numeric epsilon;6envelope rows tính lại PASS. Draw counts N45/E8/Acount1=584 và N70/E24/Acount9=2037. Đây scratch arithmetic/docs audit, không game tests hoặc generator prototype.9Markdown/144local links/13ledger proofs/diff PASS; package-lock giữ nguyên. Status chọn SPEC-03/execute_task/reasons rỗng, chỉ kiểm, chưa execution. Technical completion chỉ nói **contract có thể review/tính tiếp**; approval NONE, P1 NOT_SPEC_READY/NOT_LOCKED. SPEC-03 phải xử lý PL-FIT-01/actual geometry, release-route algorithm và annotated budgets;3targets ENV/CAMERA/MINIMAP chưa duyệt, các gate này giữ nguyên.
