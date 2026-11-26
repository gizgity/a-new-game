# DR-P1 — Route generation và feasibility G2

Revision: **1 · 2026-11-16 · DESIGN COMPLETE — PROPOSED / APPROVAL NONE**.
Owner: [SPEC-03](../tickets/DR-P1-SPEC-03.md), [A-H2 card](../../../combat-v2/tasks/DR-P1-SPEC-03.md). Không runtime/generator implementation, prototype hoặc artwork. P1 chưa SPEC_READY/LOCKED.

## 1. Nguồn và kết luận

Baseline [R06/R05/R07/R09 V1](../../REVIEW_V1.md), user `all y`/C09 giữ nguyên. [Atlas rev2](DR-P1_ATLAS_REFERENCE.md) `dad4de7efbd476f48127c637a96c9315ddedb095506c8dc2e5751f2cbc9f9e15` là reference provisional theo user, không số PoE đã đo; việc hoãn cập nhật Atlas tới nghiệm thu không miễn feasibility.

Inputs trước delta: [S1 rev3 nguyên bytes](DR-P1_WORLD_R3_HISTORY.md), LFhash `97b27f75ab2529b0d07fe115db5b29893f12f0c44b53976c179a6927c083304a`; [placement rev1 nguyên bytes](DR-P1_PLACEMENT_INPUT_R1_HISTORY.md), LFhash `14b2cfaf85aafddfd3020839d0665b343b519dd47291cb00ec66ecb21e2f9424`. Source collider/RNG đã audit trong placement§2, không đổi source code.

**PL-FIT-01 được xử lý ở mức candidate design:** bỏ circular enclosing-envelope như điều kiện nhận spawn; dùng union collider thật và catalog vị trí hữu hạn trong cùng pocket radius9D. Bố trí7–10pockets main theo N, mỗi pocket main hai cụm2–3packs; không giảm N/escorts, không tăng pocket hoặc đổi gap/budgets. Worksheet9cases gồm một walkthrough roster đúng RNG,8synthetic extrema; tất cả đạt geometry/budgets đã kiểm dưới đây. Đây không là game playable, performance, visual hoặc user playtest approval.

## 2. Delta / precedence để lock, chưa user approve

Contract set hiện hành là **S1 rev4 + placement rev2 + generation rev1**, tất cả candidate mới PROPOSED. Khi khác nhau, chính xác các mục dưới thay thuật toán candidate cũ; các mục khác kế thừa. Không sửa ngược S1 rev2 đã user duyệt planning, không nâng approval đó lên G2.

| Supersede trong candidate cũ | Candidate mới / impact |
| --- | --- |
| S1§2 `generatorVersion=1`, fixture808 layout104×80D/8main pockets tại§4 | `worldSpecVersion=1,generatorVersion=2`; fixture **DR-WORLD-808-G2**. G1 giữ lịch sử, không so hash G1/G2 như cùng identity. Bounds/route/entry/gate khác cần concept/camera/minimap targets mới đúng G2; chưa target nào được duyệt |
| S1§3 layout trước count, template×8D4,8main regions cố định | Count trước; K=ceil(M/6) main regions; layout seed chọn profile/attachment/branch hoặc loop, rồi D4. D4 không tính là đường mới. Một biome giữ nguyên |
| S1§3.7 chuyển optional packs sang main làm tăng main count | Chọn chính xác Ooptional packs bằng budget DP trước positions; M/O giữ nguyên, phân bổ lại sorted IDs sau chọn. Không roll lại roster/weights, không thay hai ngân sách |
| Placement§4 phần **placement**, §5 hex/circle sampler; S1§3.5/8 phần center/member sampling | Catalog carrier trong pocket, exact collider-union envelopes, anchors side/Y reflection và keyed slot shuffle. Roster/encounters draws, IDs/radii/weights/D06 rounding và cluster grouping giữ nguyên |
| S1 raster whole-cell union | Mask bảo thủ: cell walkable khi bốn corners cùng nằm trong **một primitive convex** (disc/rectangle) của union. Đủ chứng minh toàn cell trong union; không chỉ test center hoặc corners nằm rải ở các primitive. Junction có overlap sâu, clearance chứng minh bên dưới. Actor query inflate solid một lần theo radius thật |
| S1§5 chưa pin cách attach endpoint world vào A* grid | Bổ sung3×3endpoint cells + swept-disc attachment bên dưới; không dịch entity hoặc snap qua wall. Slot catalog có navAnchor đã kiểm cho reserved radius |

RNG namespace **`dr-world-v1` giữ nguyên** như contract RNG, không phải giá trị generatorVersion. Vì thế seed808 vẫn N45 và roster giống nguồn encounters; topology/positions khác được phân biệt bằng generatorVersion2. Không migrate/load G1 definition bằng G2 hoặc tự đọc save production.

## 3. Thuật toán hữu hạn, thứ tự và geometry

### 3.1 Pipeline / identity

`validate identity + actual modifier snapshot → count → layout → roster → budget partition/allocation/grouping → freeze → position attempt0…15 → decoration/validation → definition/session`. Roster theo placement§3/4 encounters không đổi, N từ draw đầu anchors attempt0, giữ suốt build; M=floor(0.85N+0.5), O=N−M, K=ceil(M/6). Layout/roster/weights/allocation không reroll ở attempt sau. Empty modifier snapshot trong worksheet chỉ geometry isolation, không node expedition production hợp lệ R05.

H là FNV-1a32 UTF-8/imul/zero-remap và U xorshift13/17/5 theo S1. `I(a,b)=a+floor(U×(b−a+1))`, vẫn1draw khi a=b. IDs/compare dùng ASCII, không locale. `layout` seed H(`dr-world-v1|<mapSeed>|layout|0`), đúng6draw:

1. profile I(0,2):0flat,1crest+4D,2notch−4D.
2. bump index b=I(1,K−2) **zero-based**; profile0 bỏ kết quả nhưng consume.
3. optional attachment j=I(1,K−3), zero-based.
4. branch mode I(0,1):0branch-chain,1loop.
5. architecture variant ID I(1,3); chỉ ID interface cho CONCEPT-01, không chọn art direction/target.
6. transform t=I(0,7):0–3 quay0/90/180/270°,4–7 quay rồi mirrorX như S1. Không scale D/radius.

### 3.2 Authored geometry theo D trước transform

| Thành phần | Công thức |
| --- | --- |
| Main M01…MK | center `(20+20i,20+delta(i))`, i0…K−1, delta(b)=±4 nếu profile1/2, còn lại0; pocket radius9 |
| Optional O01/O02 | center M(j)+`(0,20)` và M(j+1)+`(0,20)`; radius9 |
| Main edges | M01→…→MK; connector là rectangle width6 quanh segment giữa centers |
| Optional edges | M(j)→O01→O02, thêm O02→M(j+1) khi mode1. Branch/loop không bắt buộc để tới gate |
| Entry | `(4,20)`, heading+X, entry disc radius3; width6 connector entry→M01. Không pack/threat ở entry/corridor |
| Boss room/gate | Boss center `(lastMainX+24,20)`, radius11; connector width6 từ MK. Gate tại x=`lastMainX+13`, y17…23, approach `(gateX−0.5,20)`, accepted entry `(gateX+1,20)`; hướng/gate normal cũng transform |
| Bounds | width=`lastMainX+39`, height64; global90/270° swap dimensions |

Primitive discs/rectangles là dữ liệu collision, không artwork procedural. Gate mask đóng cô lập hai phía theo S1; không đặt pack trong Boss room. Adds-safe/combat pattern vẫn P4, không suy Boss fit từ room diameter.

MainRoute=entry→M01…MK→gate. Flat length `29+20(K−1)`=149/169/189/209D. Một bump nội bộ thêm `2sqrt(20²+4²)−40=0.792156109D`; mọi N45…70 nằm140–220D. **Đến Boss center thêm11D** từ gate, không dùng nó thay main-to-gate acceptance. Chính room giữ22D, corridor6D, pocket18D; không nới số để đạt.

Canonical graph: serialize ordered region IDs/kind/center và directed edge IDs; áp8D4, translate minX/minY về0, chọn JSON lexicographic nhỏ nhất rồi SHA256. Entry/Boss ports luôn gắn M01/MK theo công thức; hash này chỉ route graph, không mask/world hash. Loop có cycle rank1, branch0 nên khác thật sau loại D4; crest/notch/attachment còn thay tọa độ/độ dài/nhánh, không lấy variant art ID làm topology diversity.

### 3.3 Hai budgets và allocation, không tăng M

Before diagnostic: firstM sorted pack IDs main, remainingO optional (chỉ partition ban đầu minh bạch). Chọn optional bằng DP hữu hạn trên sorted pack IDs:

- State `(selectedCount,killWeight)` lưu **eliteUnits nhỏ nhất** và sorted ID list; ties elite bằng nhau lấy list ASCII nhỏ hơn. Bắt đầu (0,0)=0, xử lý từng pack; count đi giảm để không dùng pack hai lần. Không random draws.
- Chỉ giữ weight≤floor(totalKill/5), count≤O. Chọn state countO, optionalElite×100≤55×totalElite; thứ tự ưu tiên final: elite nhỏ nhất, rồi weight nhỏ nhất, rồi ID list ASCII.
- Không state hợp lệ: `BUDGET_UNSATISFIED` trước positions, không reroll/chuyển sang main bằng tăng count. DP bounded ≤11×384states ở upper snapshot1919kill (không Boss/adds), không framework mới.
- Main là complement, M/O không đổi; clear mọi temporary homes rồi chia sorted main IDs vào Kregion, optional IDs vào2region, q/remainder như S1. Chia mỗi region thành nhóm3 rồi2 theo S1; n3→[3],4→[2,2],5→[3,2],6→[3,3].

Với N45…70: main region n5/6, luôn2clusters; optional O01 n4/5, O02 n3…5, không n1. Tất cả pack/member IDs/role/radius/weights giữ nguyên, freeze homes/grouping trước attempt. MainKill≥80% và mainElite≥45% kiểm từ members, không từ count. Main có đủ để mở Boss75% và draft45%, optional không mandatory. DP là candidate placement policy cần user review trong lock; không runtime progression/gate change.

## 4. Carrier và placement contract

[Slot catalog JSON](../evidence/DR-P1_SLOT_CATALOG.json) là **bảng tọa độ design**, không runtime asset/module hoặc TARGET. Đơn vị world px, canonical pocket center(0,0), positive half X.82slots:9special+73normal; mỗi cluster tối đa3×25=75members, nên dư7slots ở case lớn nhất.

### 4.1 Catalog cố định, clearance tính trên mask

- Big b0…b8: `(74,52(i−4))`, i0…8. Reserved radius26 cho b2/b4/b6;22 cho6slot còn lại. Leader placement order **b4,b2,b6**; Bulwark escort order **b0,b1,b3,b5,b7,b8**, từng list member IDs tăng. Tối đa3leader/6Bulwark trong một cluster, các radius đều≤reserved.
- Fill vacant big slots theo bID tăng bằng normal escorts r14/IDs tăng. Ít nhất18members/cluster nên đủ normal để lấp9big slots và còn≥9normal.
- Normal prefix bắt buộc: outer `(238.01,0)`, north `(64,−248)`, south `(64,248)`, r14. Sau đó70normal slots còn lại trong catalog. Catalog xuất từ finite hex coordinate worksheet: row−12…12, col−1…11, `x=88.01+30col+15 parity(row)`, `y=15sqrt(3)row`; giữ x−14≥48.01, disc trong radius288, clearance tới mọi solid **16pxcell**≥0.01 và pair với big slots≥2px. Không phải rejection sampler runtime; CODE dùng đúng static table đã khóa.
- Grid eligibility: circle-cell walkable iff cả4corners trong disc, solid khác. Wall clearance là min distance center→solid closed rectangle trừ actual radius; không test center hoặc chia tổng diện tích. Catalog minimum **0.130911383px**, lớn hơn epsilon0.01. Catalog every pair clearance≥2px; normal grid spacing30 với r14, không lấy radius từ sprite.

**Navigation endpoint finding/closure:**6/82slots có body hợp lệ nhưng tâm containing-cell bị chặn sau clearance. Không dùng floor cell một cách mù quáng. Với endpoint world hợp lệ, xét containing cell và8neighbors; sort distance² tới point rồi cellIndex của world grid; chỉ nhận center canOccupy(radius) và đoạn point→center qua swept-disc không chạm solid với epsilon0.01. Không candidate→NO_PATH, không dịch entity. A* nối start center→goal center theo4neighbors có edge sweep, rồi nối hai đoạn off-grid đầu/cuối. Goal cũng attach như start; path smoothing chỉ swept-disc hợp lệ theo S1.

Catalog ghi navAnchor/attachClearance cho reserved radius; apply side/Y/global transforms cùng slot, không giữ cellIndex canonical sau transform. All82slots attach bằng exact segment-to-solid-rectangle distance; cả5radius classes14/16/20/22/26 có connected pocket-grid component tới center. Spawn validation phải kiểm attach/reachability, không tự đổi radius hoặc bỏ actor nếu thất bại. Đây data/query design bổ sung, không sửa runtime navigation ở lượt này.

### 4.2 Position attempts và subseeds

Mỗi attempt a dùng H(`dr-world-v1|<mapSeed>|anchors|<a>`); consume draw đầu N/discard như S1. Regions ASCII M01…MK,O01,O02: **2draw mỗi region** sideSwap=I(0,1), yFlip=I(0,1). Hai cluster IDs c0/c1 sideX theo `(groupIndex XOR sideSwap)?+1:−1`; O02 chỉ một cluster luôn side−1, sideSwap vẫn consume. yFlip0→+1,1→−1, áp cho cả region.

Cluster ID `regionId+'/c'+index`. Keyed shuffle seed H(`dr-slot-v2|<anchorSeed>|<clusterId>`); giữ3normal prefix, Fisher–Yates70normal còn lại (69draw), swap i với I(0,i). Assign normal members còn lại theo member ID tăng. Không consume encounters, không jitter/center rotation hoặc circular availableRadius. Member world canonical=`regionCenter+(sideX×slot.x,flipY×slot.y)`, rồi global D4 t. Pack home là leader position; member offset/home annotation tính từ cùng coordinate table. Không scale radius hoặc dùng AABB overlap thay pair-disc check.

Envelope pack/cluster là **union actual member collider discs**, circles/AABB chỉ broad phase. Bounds union tính từ từng center±radius, không yêu cầu enclosing circle nằm trong pocket. Validate từng body disc / solid mask / khác member, không overlap; mọi actors thuộc cùng region pocket nên union cũng nằm walkable. Không thêm padding rỗng để giả gap. Cluster members đứng hai nửa pocket theo carrier; không có pack đơn/cụm1.

Retry chỉ positions, giữ layout/count/roster/DP/homes/grouping/IDs/weights. Bất kỳ clearance/spacing fail→bỏ toàn attempt rồi a+1, không nested retry, hết a15 trả structured `GENERATION_FAILED`. Budget/input/schema fail ngay, không entry/refill/save. G2 construction có proof cho footprints nhưng implementation vẫn phải validate và giữ reject path; technical PASS không được xóa safety checks. Decoration stream attempt0 sau placement, không sửa collision/state; art placement rule sẽ theo targets CONCEPT/ART đã lock, không tự mở artwork tại đây.

## 5. Gap / connectivity proof và margins

Đo shortest path giữa hai boundary collider unions trong **world mask đã clearance Player16 đối với solid/gate**; actor không thành solid nav obstacle ở phép đo này, không cộng Player radius vào biên spawn hoặc đổi hit range. Không dùng khoảng cách tâm hoặc pocket gap. Khoảng Euclidean tối thiểu của unions là lower bound; đường witness nằm trong cleared mask là upper bound. Nếu **cả hai bound trong3–6D** thì actual shortest cũng nằm range; không cần giả Euclidean là đường qua tường. File audit ghi từng adjacency/bounds/path margin.

| Adjacent clusters | Bound/proof |
| --- | --- |
| Trong pocket | Mọi body positive half x≥48, negative half x≤−48 → lower≥96px=3D. Leader ở b4/y0 mỗi nửa cho đường witness gap≤108px=3.375D; đoạn đi giữa±54px nằm sâu trong pocket cleared mask |
| Pocket nối theo X, abs(dy)≤4D | Xextent mọi body≤267.01 → lower≥640−2×267.01=105.98px=3.311875D. Outer prefix hai phía tạo witness length `(sqrt((640−2×238.01)²+dy²)−28)/32`, max5.625709126D. Endpoints→segment nằm corridor width6 sau Player16+cell-diagonal bound; audit margin≥16px (bao gồm các vertical cases) |
| Optional nối theo Y | Dùng negative-half clusters hai đầu, north/south prefix x=−64; |Yextent|≤262 → exactgap640−524=116px=3.625D. Witness đứng trong corridor axis-aligned, Player16 vẫn cách solid ít nhất16px |

Adjacency: trong mỗi region2clusters kiểm c0↔c1; horizontal edges kiểm positive-half trước→negative-half sau; vertical optional edges kiểm negative halves. Region O02 n3 có một negative-half cluster, mọi edge liên quan vẫn có witness. Không áp3–6D cho cluster không tiếp nối nhưng tất cả member/envelope unions vẫn không overlap.

Discs pocket radius9, centers cách≥20D nên không overlap giữa regions; Boss radius11 cách last main24D. Corridors width6: clearance centerline cho Player16 hoặc actor26 cộng worst cell diagonal16sqrt2 vẫn <96px; overlapping corridor endpoints ở tâm disc tạo connected mask, không corner-cut hoặc erosion hai lần. Raster effective corridor width ít nhất6−sqrt2=4.585786D, trong4–8D. Query/navigation/closed gate semantics S1§5 giữ nguyên; damage/projectile/AI chưa implement.

Entry→first center16D, mọi spawn Xextent≤267.01px → threat boundary cách entry≥7.6559375D, đạt safe6D không cần xóa quái. Worksheet actual minimum7.696558658D. Pack-spawn members xa leader tối đa không vượt pocket đường kính18D; leash/time/AI R07 vẫn P2, không claim runtime path leash từ Euclidean.

## 6. Worked ledger / source evidence

- [Ledger JSON](../evidence/DR-P1_FEASIBILITY_LEDGER.json):9cases, seeds/draws/graph/variant/transform, trước/sau budget repartition, từng region/cluster/pack weights, entry/gate/Boss poses và digests.
- [Member coordinates CSV](../evidence/DR-P1_MEMBER_COORDINATES.csv):8,714member records, ID/role/rarity/leader/radius/weights/home/cluster/slot/local/canonical/world coordinates. Đây **design worksheet**, không capture/runtime.
- [Audit JSON](../evidence/DR-P1_FEASIBILITY_AUDIT.json):181adjacent-cluster gaps có lower/free-path upper và mask margins. Min lower3D; max upper5.625709126D; min path margin16px.4,926,311whole-map member-pair checks PASS; catalog every pair và từng actual radius/cell mask PASS.

| Case / seed | Depth/Asc | Input roster | N / members | Kill / eliteUnits | Main kill / elite | MainRoute D |
| --- | --- | --- | --- | --- | --- | --- |
| C00 /808 |1/0 | **Exact SPEC-02 RNG**;644members,823encounter draws |45/644 |661/80 |598/80 |149.792156 |
| C01 /200 |1/0 | Synthetic base8,max role mix |45/405 |422/80 |359/80 |149 |
| C02 /304 |3/2 | Synthetic base18 |55/1045 |1075/140 |923/140 |169 |
| C03 /412 |4/3 | Synthetic base18 |50/950 |991/190 |858/190 |169 |
| C04 /501 |6/0 | Synthetic base18 |60/1140 |1177/170 |1006/170 |189.792156 |
| C05 /605 |7/2 | Synthetic base8 |55/495 |540/210 |468/210 |169.792156 |
| C06 /740 |9/4 | Synthetic base18,zero node modifiers |70/1330 |1437/348 |1247/348 |209.792156 |
| C07 /800 |9/4 | Synthetic D06/07/08caps35%/15pp/6pp,base18→24 |70/1750 |1919/584 |1669/584 |209.792156 |
| C08 /904 |9/4 | Same caps,white base18→24,blue/amber base8→10 |55/955 |1070/450 |870/450 |169 |

C00 uses full encounters draw order, not uniform14/member estimate; zero modifiers are only geometry isolation. C01–08 use seed **thật cho N/layout/placement shuffle**, rarity integer counts đúng nguồn nhưng **canonical rarity blocks, max-role extrema** thay encounters RNG để stress. Không tuyên bố các roster này đã roll tự nhiên từ seed hoặc prove P5 path đạt toàn caps. Không trộn fixture overrides thành production identity. Một roster C00 và carrier proof không là runtime save integrity evidence.

Before→after example C01: initial main342kill/0elite→359kill/80elite; no elite on main ban đầu nên **FAIL**, DP sửa bằng đổi home membership, không weights. C06 initial130/348elite<45%→348/348; C07 initial1556/1919kill,280/584elite đã đạt, DP vẫn deterministically chọn partition theo objective. M/O và member digest không đổi trong repartition, positions không làm denominator thay đổi.

8canonical graph digests khác nhau sau D4 trong9cases; C03/C08 trùng graph có chủ ý vì cùng layout shape, khác N/roster không được đếm thành graph mới. Branch C01 cycle0 khác loop C00 cycle1 ngay cùng N45/K7. Variant1…3 chỉ enum chờ visual design; **chưa hoàn tất3architecture targets**.

Digests worksheet: SHA256 trên JSON object keys ASCII tăng, member array memberId tăng, numbers JSON.stringify world px (IEEE754), no whitespace; graph digest trên lex-min graph JSON đã nêu. CSV lưu số double round-trip bằng decimal, LF; không round6decimals ở bảng để nhận fit. PROGRESS outputs pin raw file LFhash; không gọi các digest này là runtime WorldDefinition/mask hash.

## 7. Kết quả / gates còn lại

**Design feasibility PASS cho candidate G2:** có coordinates/role/radii/weights/clearance/gaps/budgets thực trong worksheet, không chỉ total area. PL-FIT-01 **RESOLVED_IN_PROPOSED_DESIGN**, chưa user approve hoặc chứng minh CODE render/query đúng. Old G1/circle failure vẫn đúng, không xóa evidence; candidate formation khá rộng theo Y cần kiểm nhịp/aggro/readability/feel khi P2 nghiệm thu, không suy từ geometry. Một main pocket cap có thể chứa **150members tĩnh** (2×3×25); đây không active count, không chứng minh mục tiêu thường30–60/stress80–120 đã đạt. Concept/world crowd fixture phải thể hiện case này, P2/P6 đo activation/visible count/feel/FPS thật; không âm thầm cap/xóa quái để đạt tải.

Contract nguyên vẹn khi retries đổi side/flip/shuffle: carrier82positions đều pair-disjoint và clear trong cùng radius9, witnesses luôn tồn tại; global D4/grid-aligned translation bảo toàn. Mask connectivity/route proof là design, CODE/VERIFY vẫn phải tạo mask/hash/query/gate traces thật. Budget DP có reject nếu không có subset hợp lệ, không claim đã exhaust mọi mod history; integer/source bounds và9worked cases đã kiểm. Atlas ranges vẫn provisional, cập nhật lúc nghiệm thu đúng user.

Technical docs/worksheet validation PASS; game build/typecheck/tests/renderer/FPS/real-device/visual/user playtest **NOT CHECKED/NONE mới**. ENV/CAMERA/MINIMAP targets còn thiếu, CONCEPT/ART/lock/implementation chưa chạy. G2 direction phải review cùng milestone lock; không thay artwork/Bible/DDR hoặc self-approve từ tính toán.
