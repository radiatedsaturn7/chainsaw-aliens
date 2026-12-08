# 3D Car Design: roster studies

Open **Graphics → 3D Car Design → Menu → Roster studies** to edit a copy
of a design. Undo returns to the previous working design. Choose the existing
**3D** version of the same car in a race or garage to see its bundled study.
The 2D versions, car documents, progression, handling and saves are unchanged.
To view the earlier 3D artwork, add `studioRoster=legacy` to the game URL.

| Existing 3D roster name | Reference vehicle | Studio exercise |
| --- | --- | --- |
| Linaria 2021 | 2021 Porsche 911 GT3 (992.1) | Compound surfaces, fixed wing |
| Linum 1983 | John Buffum Audi quattro A1 R44 tribute | Angular bodywork and rally lamp openings |
| Ember Pod Prototype | Tata TAMO Racemo | Compact, multi-opening fascia |
| 2018 Kestrel 660 | Honda S660 6MT | Kei-car width, short overhangs and separate tracks |
| 2005 Flint Coupe | Citroën C4 Coupé VTS 180 | Raked roof and glass |
| 2024 Caravan-9 | Kia Carnival LX7 | Three seating rows |
| Dustjack V8 | Local Motors Rally Fighter | High stance and underbody |
| Lark 1600 1990 | Mazda MX-5 Miata 1.6 NA | Roadster hardpoints and lamps-down silhouette |
| Briar XT 2004 | Subaru Forester 2.5XT | Boxy body and hood scoop |

These editable studies are not photo-accurate replicas. This pass adds:

- **Linaria:** adjustable swan-neck supports that attach from above.
- **Linum:** flatter nose with a wider grille and more rectangular lamps,
  revised coupe profile and side molding.
- **Ember Pod:** a continuous dark fascia finish spanning the separate
  front apertures, with independent front and rear insert controls.
- **Kestrel:** dark fabric targa cover, lower nose and reshaped apertures.
- **Flint:** two rear glazing faces separated by a physical divider.
- **Caravan-9:** longer roof, upright hatch and 2+2+3 seating.
- **Dustjack:** visible suspension links, axles and skid plates; static
  body geometry only, not a suspension-physics change.
- **Lark:** two flush headlamp lids with recessed shutlines.
- **Briar:** longer roof, upright framed hatch, rails and taller tail lamps.

The following photo-reference pass moved the Linaria's headlamps into the
hood shoulders and opened the Lark's cabin with a fixed windshield and
folded top cover. The Linum got the black rally fascia and period wheel
colors; the Kestrel got darker end bands and a reshaped aft deck. The
Ember Pod got sculpted side and hood recesses. The Flint's rear optics
were raised and wrapped; Caravan-9 got a taller grille, rear window trim
and a sliding-door track. The Dustjack got round headlamps and a larger
dark mouth, and the Briar got a wider grille and more accurate lamps.

The Honda fabric roof and Miata top/headlamp lids are not animated. The
Carnival still uses the common door shut-lines rather than modeled
sliding doors. Some trim and optical outlines remain approximations.

Run `node tools/vehicle-validation/build-studio-roster.mjs --write` to
regenerate the bundled model pairs from the editable genes. Append study IDs
to re-export only those packs without dropping the other registry entries.
The packs bind only to those existing model references. Compact geometry is capped at
15,000 triangles with four wheels and fitted to existing wheel hardpoints.
If a pair fails to load, the game uses that car's earlier assets.

See [the exact variants and photo sources](studio-roster-photo-references.md).

## Scaling to the verified 660-car roster

The native editor generator remains the source for each editable design. Use
the **Find a car** field inside **Roster studies** to search by in-game name,
real-world reference, or year. Only finished, bundled studies are listed.
Queued cars keep their current assets; they aren't counted as conversions.

To create or refresh the authoring queue from an exact Git revision:

```sh
python3 tools/vehicle-validation/audit-studio-roster.py --revision HEAD --queue /tmp/studio-queue.json
```

The audit reads committed vehicle documents (including compact-v1 wrappers),
checks 660 unique 3D IDs and independent body/wheel references, then validates
each enrolled study against its original car. It checks equivalent named 2D
car provenance only when the 3D document does not carry a reference. A blank
reference means investigate original art or catalog notes; don't guess a donor
or claim a photo match. This audit needs the local car blobs, not the full art
checkout. It doesn't auto-enroll anything.

Per batch: confirm the exact trim and compare independent views, fit each
editable genome to the stock hardpoints, enforce 15,000 total gameplay
triangles including all four wheels, verify deterministic exports, then inspect
the model in the editor and in the game renderer. Original car documents,
suspension and handling stay intact. Keep all other cars on existing assets.

New static packs can be generated with `--write --compact <id ...>`.
The compact format keeps the same faces, materials, lamp roles, and exact
joint transforms, with at most 0.005 mm of rounding per position axis.
The editable genome and editable engine export are not quantized.
Texture coordinates retain their wrap across the atlas edge. Both pack
versions are readable, so cached assets remain usable. The site size gate
continues to apply; record actual package sizes as more cars are added.

### Arrowleaf Trefoil 2012

- This study models the pre-facelift US-market [2012 Kia Rio 5-Door LX](https://www.kiamedia.com/us/en/media/pressreleases/3833/all-new-2012-kia-rio-5-door-and-rio-sedan), with the 1.6 GDI, six-speed manual and covered 15-inch steel wheels. The [US brochure](https://www.auto-brochures.com/makes/Kia/Rio/Kia_US%20Rio_2012.pdf) supplies the dimensions and stock tire size; the [LX hatchback photo set](https://www.carsdirect.com/kia/rio/2012/pictures) supplies matched front, side and rear views. Not the four-door sedan or SX.
- The genome fits the five-door side profile, sloped backlight, swept headlamps and narrow upper grille. Per the [owner's manual](https://www.kirmanual.com/light_bulbs-112.html), the quarter unit contains stop and turn, while the liftgate unit contains running and reverse lenses. The editable split-hatch control keeps a narrow painted gap and leaves each function in its own aperture. The original body and wheel bindings and all lamp and axle mounts are unchanged. The stock eight-pocket wheel-cap pattern is editable. Lamp interiors, lower corner trim and hatch shut line remain simplified.

### Coastal Trefoil 2012 and Violet Trefoil 2012

- **Coastal Trefoil** represents the US [2012 Kia Optima LX](https://www.kiamedia.com/us/en/models/optima/2012) 2.4 GDI six-speed manual, nonhybrid. The [US buyer brochure](https://cdn.dealereprocess.org/cdn/brochures/kia/2012-optima.pdf) specifies manual-trim 205/65R16 steel wheels; the [original 52960-2T100 cover](https://www.hubcaphaven.com/p/16441/h66023-kia-optima-oem-hubcap-16-inch-529602t100.html) supplies the eight-pocket pattern. The [LX photo set](https://royalfiveauto.com/vdp/24400888/Used-2012-Kia-Optima-LX-MT-for-sale-in-COLUMBUS-OH-43231) shows the pre-facelift shell from multiple sides but depicts an automatic with alloys despite its label, so it was used only for shared body and trim landmarks. The stock replacement normalizes its legacy negative-Z chassis while retaining original physical hub and optical coordinates. The [factory service illustrations](https://charm.li/Kia/2012/Optima%20L4-2.4L/Repair%20and%20Diagnosis/Lighting%20and%20Horns/Tail%20Lamp/Service%20and%20Repair/) locate reverse inside the deck-lid lens and turn outside.
- **Violet Trefoil** represents the US [2012 Kia Forte Koup EX](https://www.kiamedia.com/us/en/media/pressreleases/3827/2012-kia-forte-koup), 2.0 MPI and six-speed manual, with body-color bumpers and five-spoke 205/55R16 alloys. The [US brochure](https://cdn.dealereprocess.org/cdn/brochures/kia/2012-forte.pdf), [EX body angles](https://www.carhavenva.com/Inventory/Details/996c09d2-a34f-47f3-aaa6-dc63859283ae) and [factory 16-inch alloy](https://www.kia.parts/oem-parts/kia-wheel-alloy-529101m460) establish size and shape without copying the photo vehicle's optional sunroof or automatic interior. The [inner lamp assembly](https://www.kiapartsnow.com/genuine/kia-lamp-assy-rr-co~924041m300.html) carries the reverse lamp, separated from the outer optical chamber. The dual tips exit on the passenger side and the rear plate is in the lower bumper.
- Both are independently editable from the shared native fascia, optics and wheel controls; no common generator or car document changes are needed for this batch. Exact lamp internals, trim contours, mirror repeaters and underbody detail remain simplified.

### White Trefoil 2014 and Tangerine Clover 2011

- **White Trefoil** is the base US [2014 Kia Cadenza Premium](https://www.kiamedia.com/us/en/models/cadenza/2014/pricing), 3.3 GDI FWD with the six-speed automatic. The [US equipment brochure](https://cdn.dealereprocess.org/cdn/brochures/kia/2014-cadenza.pdf) separates the stock 18-inch fit from the 19-inch Technology wheels and the optional panoramic roof. The [face, profile and rear photo set](https://bid.cars/en/lot/1-64104574/2014-KIA-Cadenza-KNALN4D72E5124498) establishes the common shell; it is not the wheel or package reference. The [18-inch original alloy](https://www.originalwheels.com/kia-wheels/cadenza2014rims.php) has ten split spokes, represented by a new twenty-spoke preset. Reverse is inboard in its trunk-deck units, as documented by the [owner's manual](https://www.dezosmanuals.com/wp-content/uploads/2021/09/2014-Kia-Cadenza-OM.pdf).
- **Tangerine Clover** is the pre-facelift continental [Kia Picanto TA five-door](https://prod2-press.kia.com/eu/en/home/models/picanto/picanto-2011.html), 1.25 Kappa and five-speed manual without ISG. [Launch photos](https://www.carswp.com/images-kia-picanto-5-door-ta-2011-132919) show the bronze hatch from front, side and rear; the launch [Italian brochure](https://asset.moto.it/pricelist/auto/d90e5ab1c2f36ebaeef11d51093523d1/picanto_apr2011-brochure.pdf) and original tire envelope support the covered 14-inch steel fit. The [2011 manual](https://www.manualzz.com/doc/6750213/kia-picanto-2011-owner-s-manual) puts reverse at the right lower bumper and the red fog housing opposite, not in the tall stop/turn clusters. The Studio option moves the independent reverse circuit between the lower housings without adding or moving stock mounts. The opposite red housing is visual only.
- Original vehicle bindings, stock hubs, camera and handling remain unchanged. Fascia moldings, wheel-face relief and the decorative mirror and hatch hardware are simplified.

### Fir Clover 2007

- This study fits the U.S. [2007 Ford Five Hundred SEL](https://directechs.blob.core.windows.net/directwirebrochures/brochure2103_0.pdf) with the front-wheel-drive six-speed automatic, painted upper mesh with bright perimeter, and standard 17-inch seven-spoke wheels. Matched [SEL dealer photos](https://www.victorymotorsofcolorado.com/inventory/2007-ford-five-hundred-sel/114061) establish the rear quarter and side; brochure page 5 establishes the nose. The optional chrome mesh, fog lamps and 18-inch wheels are not fitted.
- The editable rear quarter apertures have independent stop, running, reverse and turn channels. The grille mesh sits within the cut opening, with the lower duct separate. Stock physical optical and wheel anchors, axle clocking, body/wheel bindings and camera are preserved. The bulky bumper, broad headlamp lenses and fine body shutline curves are stylized.

### Cudweed 2000

- The [2000 Ford Taurus LX sedan](https://www.auto-brochures.com/makes/Ford/Taurus/Ford_US%20Taurus_2000.pdf) has its own native Studio study. The matched [South Carolina](https://bid.cars/en/lot/0-45918359/2000-Ford-Taurus-1FAFP5224YA141831) and [Texas](https://bid.cars/en/lot/0-46443027/2000-Ford-Taurus-1FAFP5225YG164385) LX body views establish the rounded nose, oval opening, clear front housings and outer red rear wedges. The game’s sage paint, black mirrors and bronze six-spoke wheel finish are deliberate; the auction cars' differing covers are not the game wheel-color reference.
- The [Ford owner guide](https://www.fordservicecontent.com/Ford_Content/catalog/owner_guides/00tauog1e.pdf#page=194) specifies an outer red multi-function lamp with separate backup bulb. The optional lower-clear/red-turn arrangement keeps the game circuits independent. The exact stock body/wheel references, physical mounts, tire envelope, car document, driver camera and handling remain unchanged. Trim, interior switchgear and precise lens paths are approximations.

### Beech Clover 2012

- The study fits the U.S. 2012 Ford Edge SE 100A FWD, 3.5 V6 with six-speed automatic. [Matched SE photos](https://www.carfax.com/vehicle/2FMDK3GC3CBA12977) establish the 17-inch split-spoke alloy, three bright grille bars, black vertical bumper blanks and raked hatch. The game keeps its original weathered bronze and silver wheels.
- The [non-Sport housings](https://ford.oempartsonline.com/v-2012-ford-edge--se--3-5l-v6-gas/electrical--tail-lamps) contain upper white [backup](https://www.carcarekiosk.com/video/2011_Ford_Edge_SE_3.5L_V6/lights/reverse_light) and lower amber [turn](https://www.carcarekiosk.com/video/2011_Ford_Edge_SE_3.5L_V6/lights/turn_signal_rear) chambers inside the clear inboard strip. The editable optics keep those circuits independent. Chrome-to-headlamp seam, rear-lamp fluting and fine hatch trim are stylized; stock physical bindings, wheel/lamp mounts, camera and handling are retained.

### Goldenberry Clover 2010

- This study fits the standard U.S. [2010 Acura ZDX](https://acuranews.com/en-US/releases/release-cc58b978ac99b0cf6d48c4004c34bb0c-2010-acura-zdx-introduction) with SH-AWD, 3.7 V6, six-speed automatic and standard 19-inch seven-spoke alloys. [Honda’s body development report](https://www.jstage.jst.go.jp/article/hondatechnicalreview/22/1/22_2010_22_1_2/_pdf) shows the two roof panes, concealed rear handles and sculpted quarters. The game’s weathered bronze finish stays.
- Cutouts include the unbadged satin shield, corner auxiliaries within the lower ducts, red quarter stop/turn and separate liftgate backup apertures matching the [base-trim Acura parts diagram](https://www.acurapartswarehouse.com/parts-list/2010-acura-zdx--5dr_base-ka6at/electrical_exhaust_heater_fuel/taillight_license_light.html). The panoramic roof, sloping hatch and deck inserts remain editable. Fine trim and optical internals are stylized; stock mounts, camera, wheel bindings and handling remain unchanged.

### RTG-S

- This is the U.S. [2024 Subaru Impreza RS](https://www.subaru.com/content/dam/subaru/downloads/pdf/brochures/2024/MY24_Impreza_Brochure.pdf), with the 182-hp 2.5 flat-four, AWD, eight-ratio CVT mode and standard 225/40R18 fitment. The [factory front](https://di-sitebuilder-assets.s3.amazonaws.com/Subaru/modelLandingPages/Impreza/2024/Color/027.jpg) and [rear and side angles](https://m.subaru.ca/WebPage.aspx?WebPageID=24954&WebSiteID=282) establish the broad grille, raked corner fog pockets, black roof lip and dark split-spoke wheel pattern. The game's actual paint texture is weathered burgundy and its alloys are bronze. Those colors take precedence over the factory photo colors.
- The editable grille, round corner lenses and split hatch/quarter cutouts are physically separate. Subaru's [RS lamp parts diagram](https://parts.subaruonlineparts.com/v-2024-subaru-impreza--rs--2-5l-h4-gas/electrical--tail-lamps) shows distinct outer and backup housings. Running, brake, amber turn and hatch-mounted white reverse circuits function independently in the game. Fine lens relief, hatch sheet-metal detail and packaging are simplified. The original car/physics/camera documents, body/wheel bindings and eight physical attachment transforms are unchanged.

### Briar 2024

- This is the U.S. [2024 Subaru Forester Base](https://www.subaru.com/content/dam/subaru/downloads/pdf/brochures/2024/2024_Forester_Brochure_032024.pdf), not the Wilderness. The Base brochure and matched Base dealer photos (Anchor Subaru S19143 rear/side and Goben Cars 25689 front) supply the roof and glass proportions, five-port base steel wheel cover, black horizontal grille slats and unlit corner ducts. The game's olive and bronze finish and low rails are original to this slot; the production Base has silver wheel covers and no raised rails.
- The editable fascia includes red corner hooks, separate white inboard backups, lower passive reflectors, an unpainted-looking impact bumper and a single round passenger-side outlet. The separate rear lamp housings follow the [Forester Base parts diagram](https://parts.subaruonlineparts.com/v-2024-subaru-forester--base--2-5l-h4-gas/electrical--tail-lamps). Panel creases, lamp internals and fine trim are approximated. The original model bindings, physical light and wheel mounts, handling and driver camera/overlays stay unchanged.

### Apple Clover 2003

- The saved car depicts the non-navigation U.S. 2003 Acura CL Type-S with the 3.2 V6, six-speed manual, and helical limited-slip differential. [Acura's 2003 release](https://acuranews.com/en-US/releases/release-be2be86fcc08a6970b72f6004c34c781-2003-acura-3-2-cl-luxury-performance-coupe-adds-all-new-6-speed-manual-transmission) establishes the body-color grille surround, larger lower intake and clear upper rear lenses. [The photographed six-speed](https://carsandbids.com/auctions/9AMOya1j/2003-acura-cl-32-type-s) supplies exterior shape and twin-spoke alloy references only; it has navigation and was photographed in silver. The stock saved game already uses weathered evergreen paint and warm charcoal upholstery, and those colors stay.
- The native genome includes the low shield grille, three lower openings, a flush roof insert, period twin-spoke wheels, and floor-mounted oval outlets. Independent reverse and amber directional chambers occupy the clear upper part of each rear housing, above the red running/stop section. The original eight signed mounts, stock body and wheel refs, and original cockpit overlays stay unchanged. The compact drive pack uses 14,286 triangles with all four wheels. The fine front fender-to-lamp roll and lens engraving are simplified.

### Broom Clover 2005

- Uses the U.S. 2005 Toyota Camry Solara SE Convertible, 3.3 V6 and five-speed automatic, not the SLE or coupe. The [Toyota U.S. brochure](https://www.auto-brochures.com/makes/Toyota/Solara/Toyota_US%20Solara_2005.pdf) establishes the 107.1-inch wheelbase, 192.5-inch length, 17-inch alloys, fog lamps and four seats; [the 2005 SE auction gallery](https://www.luckyoldcar.com/spring-classic-2025/p/166-2005-toyota-solara-convertible) shows the same car with the top open and closed. Current stock art depicts the roof folded even though an earlier provenance note describes a closed-roof model. The game colors stay oxidized red and warm tan, not the photographed silver and gray.
- The editable model has an open four-seat cabin with two rear places, a folded fabric boot rather than a fixed coupe shell, shallow deck lip, and separate round fog apertures. The five-spoke alloy design follows the documented SE Convertible. The original save, handling, camera, overlays and all eight signed mounts are unchanged. The shipped compact pack uses 14,907 gameplay triangles including all four wheels. The roof pose is fixed; fender blends and lens engraving remain simplified.

### Black Trefoil 2005

- This study represents the U.S. first-generation [2005 Volkswagen Touareg V6](https://autocatalogarchive.com/wp-content/uploads/2019/07/VW-Touareg-2005-USA.pdf): 3.2 gasoline, six-speed Tiptronic, 4XMOTION, steel springs and stock 255/60R17 tires on five-spoke Canyon alloys. The [seller's Canyon-wheel and equipment photos](https://bringatrailer.com/listing/2005-volkswagen-touareg-11/) supplement the [same-VIN front, rear and profile photo set](https://bid.cars/en/lot/0-44064801/2005-Volkswagen-Touareg-WVGZG77L95D025440). Optional air suspension, rear locker, and photo-vehicle equipment swaps are not reproduced.
- The native editable fit carries over the game car's aged olive paint, dark seals, and saddle cabin instead of the reference trucks' colors. It uses rounded clear two-bowl fronts, a distinct upper radiator grille and three lower openings, a hatch with one recessed plate pocket, red corner lenses with low clear reverse chambers, and five-spoke alloy geometry. The period fog housings, mirror repeaters, roof rack crossbars and fine wheel-casting details are simplified or omitted. No badges are added. The exact stock mounts, driver view, and handling are unchanged.

### Bergamot Clover 2013

- The reference is the pre-facelift German [2013 Opel Mokka Selection 1.6 ecoFLEX](https://www.opel-niedersachsen.de/media/files/Mokka-2013-06-24.pdf), 115 PS, front-wheel drive with a five-speed manual. [Opel's July brochure](https://www.opel-team-niedersachsen.de/media/files/Mokka-2013-07.pdf), pp. 16–17 and 39, supplies the base halogen lamps, three-place rear seat and RRY 16-inch covered steels. The matching [2013 front and profile](https://commons.wikimedia.org/wiki/File:Opel_Mokka_ecoFLEX_Edition_%E2%80%93_Frontansicht,_25._August_2013,_D%C3%BCsseldorf.jpg) and [rear and profile](https://commons.wikimedia.org/wiki/File:Opel_Mokka_ecoFLEX_Edition_%E2%80%93_Heckansicht,_25._August_2013,_D%C3%BCsseldorf.jpg) photos by M 93 show common body landmarks on the Edition, not its fog lamps, alloys, or polished exhaust as Selection equipment.
- The editable model keeps the game's aged evergreen and charcoal cabin. It has the two main front openings, non-lighted base-trim fog blanks, red quarter lamps with inboard clear backup and turn chambers, and five-pair relieved steel covers rather than the Edition alloys. The optional **Raise single satin grille blade** control moves the bright strip within the existing cutout and exposes dark louvers below it. Preserved stock hubs and lamp mount transforms, camera, and handling. Mirror indicators, skid plate finish, hatch recess, and lens engraving remain stylized; no badges were added.

### Betony 2021

- The [2021 Polestar UK fleet brochure](https://www.polestar.com/dato-assets/11286/1621928894-polestar-2-fleet-and-business-uk.pdf) identifies the 300 kW, 78 kWh Long Range Dual Motor, 2,736 mm wheelbase, and standard 245/45R19 five-V-spoke wheels. The [same-car UK front, side and rear photos](https://bumpygoat.co.uk/used-cars/2021-polestar-2-long-range-dual-motor-38294/) show the original open grille, broad fastback hatch, and red running-light signature. Their options and dark blue paint are not copied; the game car keeps its weathered green-teal body, ivory roof, and right-hand-drive cockpit. No badges, fog projectors, performance brakes, or exhaust outlets are added.
- The **Broad rectangular grille frame** fits between the lamps without cutting their housings. The **Connected rear running-light surround** gives the two corner guides a recessed central running blade with separate brake, amber turn and white reverse channels. The indicator, projector and wheel relief are stylized; the animated factory welcome sequence is not reproduced. The model IDs, physical mounts, handling, and first-person layers are unchanged.

### Alyssum 2009

- Based on the U.S. 2009 smart fortwo Pure coupe (451), with a 1.0-litre naturally aspirated three-cylinder, five-speed automated manual, black Tridion safety cell, opaque roof and 15-inch steel-wheel covers. The [U.S. factory brochure](https://www.auto-brochures.com/makes/Smart/Smart_US%20Fortwo_2009.pdf), pp. 14–15, establishes the Pure equipment and two seats. [Matched body photos](https://bid.cars/en/lot/1-72585196/2009-Smart-Fortwo-WMEEJ31X99K232843) supplement the blue car's panels and doors; its aftermarket-looking wheels are not the reference. The Studio study keeps the game's aged straw and charcoal, not the photo car's color.
- The editable safety-cell sweep shares the actual quarter and door surfaces; the short grille, stacked rear apertures and fine-slot wheel covers are editable. The [U.S. owner manual](https://www.mbusa.com/content/dam/mb-nafta/us/smart/manuals/2009/owners_manual.pdf) identifies the upper combined red lamp and separate backup bulb. The game uses independent material channels under the same upper lens. The native two-seat cabin preserves the stock cockpit layers, binding and mount positions. The imported game's 3D chassis is stretched compared with the brochure, so the exact in-game hub spacing is retained. Fine roof texture, lower trim and the third brake lamp are simplified or not reproduced; no badge is added.

### Apricot Clover 2010

- The roof-up study fits the U.S. 2010 BMW Z4 E89 sDrive35i, N54 twin-turbo inline-six, six-speed manual and standard staggered 17-inch Style 292 turbine alloys. [BMW's U.S. technical sheet](https://www.press.bmwgroup.com/usa/article/attachment/T0076692EN_US/111740), [factory brochure](https://www.auto-brochures.com/makes/BMW/Z4/BMW_US%20Z4_2010.pdf) and an [exact manual, standard-wheel car](https://bringatrailer.com/listing/2010-bmw-z4-sdrive35i-3/) distinguish it from the sDrive30i and the optional larger Sport wheels. The [matched roof-up gallery](https://bid.cars/en/lot/1-95460605/2010-BMW-Z4-WBALM7C54AE381953) supports body and light shape only. The game retains its original weathered blue-gray exterior and saddle upholstery.
- The editable fit includes a short two-place cabin, fixed raised hardtop with a panel shutline, twin bright slat grilles, twin front projector forms, recessed red rear units with clear chambers, and paired lower exhausts. The roof does not open, fine optical details are stylized, and no badges are added. The original model IDs, physical anchor locations, handling and first-person layers are unchanged.

### Bladder Campion 2010

- The reference is the German-market production [2010 BMW M3 GTS](https://newsroom.bmwgroup.com/emea/technical-specifications-bmw-m3-gts-052010/), not the standard E92 M3 or the 2009 preview. The July BMW PressClub [front](https://mediapool.bmwgroup.com/download/edown/pressclub/publicq?actEvent=scaleBig&attachment=1&dokNo=P90065437&quality=90&square=0), [side](https://mediapool.bmwgroup.com/download/edown/pressclub/publicq?actEvent=scaleBig&attachment=1&dokNo=P90065426&quality=90&square=0), [rear](https://mediapool.bmwgroup.com/download/edown/pressclub/publicq?actEvent=scaleBig&attachment=1&dokNo=P90065445&quality=90&square=0) and [wing detail](https://mediapool.bmwgroup.com/download/edown/pressclub/publicq?actEvent=scaleBig&attachment=1&dokNo=P90065443&quality=90&square=0) establish the fascia, four grouped exhaust tips and two-pedestal wing. [Production tire data](https://myair-bdr.bmwgroup.com/static/manual/RadReif/RadReif/00/M-GmbH/reifenfabrikate_M_2010.htm) confirm the staggered 255/35 ZR19 and 285/30 ZR19 fitment. The native body retains the game's aged orange and machined silver wheel faces rather than recoloring them to BMW's Fire Orange and black.
- Edit the dark twin kidney apertures, three lower cutouts, splitter, wing and the two-seat interior with half cage. Split rear lenses keep running, stop, direction and reverse circuits independent. The authoring envelope is slightly widened for the stock axle positions and staggered rear tire envelope; the original car document, body and wheel references, eight signed mount positions/clockings, original cockpit, and race handling are unchanged. Production trim, lamp interiors and the carbon weave are approximated.

### Satureja 2007

- This is the U.S. [2007 BMW Z4 M Coupe (E86)](https://www.press.bmwgroup.com/usa/article/detail/T0017748EN_US/press-kit-2007-bmw-z4-m-roadster-and-coupe?forceSitePreference=DESKTOP), with the 330-hp 3.2-liter S54, six-speed manual, brushed aluminum base cabin, and the staggered 18-inch 224M double-spoke alloys. The [BMW U.S. M brochure](https://www.auto-brochures.com/makes/BMW/Z4/BMW_US%20Z4M_2007.pdf), PDF pp. 5–7, 9, 14–15, supplies matched front, rear and side views, roof section, equipment and the 225/45R18 and 255/40R18 production fit. Not the E85 M Roadster, 3.0si Coupe, or later E89 hardtop.
- The editable study keeps the game's burgundy and silver, with a swept side recess, twin-bubble closed roof, rear hatch glass, dark slats with bright kidney bezels, three lower cooling ducts and grouped quad outlets. White reverse, red stop and the turn circuits are separate. Original car and handling documents, body and wheel bindings, exact physical mounts and cockpit overlays stay unchanged. Hatch transitions, window trim, detailed lamp internals and the 224M bolt pattern are simplified.

### Silverweed 2002

- The study is the U.S. 2002 BMW Z3 M Coupe (E36/8), 315 hp S54 and ZF five-speed manual, with the fixed non-sunroof roof and 225/45R17 front and 245/40R17 rear on Style 40 Roadstars. The [U.S. original-car gallery and window sticker](https://bringatrailer.com/listing/2002-bmw-m-coupe-46/) confirm that specification; the [BMW coupe manual](https://www.manualslib.com/manual/368714/Bmw-M-Coupe-2002.html?page=125) distinguishes rear direction, backup, running, stop and side-marker chambers. BMW North America's [engineering exhibit](https://theultimatedrivingmuseum.org/exhibits/bmwz/2002-m-coupe/) establishes the coupe nose and cabin, with the mixed-market exhibit washers excluded. A [matched earlier E36/8 gallery](https://collectingcars.com/for-sale/2000-bmw-z3-m-coupe-2) supplies the unchanged side and rear roof proportions, not the powertrain.
- The genome keeps the game's weathered gray-silver and the machined-silver wheels, with a taller rear hatch and parked rear wiper, fender gills, dark twin kidney grille slats, vents, separate functional rear lamp circuits, five sculpted spokes and two pairs of exhausts. The editing envelope allows clearance for the original staggered axles. All original signed positions and clockings, preset bindings, cockpit art and handling remain stock. Small lens divisions, panel details and the wheel face are stylized.

### Saskatoon Clover 2008

- This study is the facelift [2008 U.S. BMW 650i E63 Coupe](https://www.press.bmwgroup.com/usa/article/detail/T0017903EN_US/press-kit%3A-2008-bmw-6-series-coupe?language=en_US) with the 360-hp 4.8-liter V8 and standard six-speed manual. The [U.S. brochure](https://bmwonlinebrochure.com/wp-content/uploads/2026/08/2008-bmw-6-series.pdf), PDF pp. 2, 4, 9–11, 19 and 24–26, supplies the matched coupe front/rear family views, facelift optics, glass roof panel, cross-section dimensions and standard 18 x 8 Style 248 wheels with 245/45R18 tires on both axles. The [U.S. non-Sport Style 248 car](https://bringatrailer.com/listing/2008-bmw-650i-13/) cross-checks external trim only; the pictured car is automatic. No E64, M6 or Sport Package parts are used.
- The editable study preserves the game's bronze paint and brushed silver wheels. It includes the closed glass panel and four-seat coupe cabin, twin bright kidney grilles, recessed twin-bowl headlamps, a full-width lower cooling area with separate fog apertures, raised rear deck, independent rear lamp circuits and one round exhaust per side. The roof is not animated, and fine optics and wheel details are approximated. Exact model bindings, eight signed stock mounts, cockpit overlays and physics remain unchanged.

### Hawthorn Clover 2011 and Pineneedle Clover 2012

- **Hawthorn Clover:** [2011 U.S. BMW X5 E70 xDrive35d](https://newsroom.bmwgroup.com/americas/the-2011-bmw-x5-us-version/), facelift M57 3.0 twin-turbodiesel and six-speed automatic. The [same-car diesel gallery](https://carsandbids.com/auctions/KZAVyeok/2011-bmw-x5-xdrive35d) provides front, side, rear, fog, roof and wheel views, and BMW's [U.S. order guide](https://www.xoutpost.com/attachments/x5-e70-forum/42397d1275671522-finally-2011-e70-order-guide-1.pdf) distinguishes the 18 × 8.5 Style 209 with 255/55R18 from the different Style 210 face. The genome keeps the original game's aged graphite and darker brushed wheel finish. It has a taller two-row cabin, fixed panoramic glass, broad upright kidneys, raised round fogs above three cooling ducts and two separated exhaust tips. The divided tail clusters retain independent light roles.
- **Pineneedle Clover:** 2012 U.S. BMW X3 F25 xDrive28i, naturally aspirated N52 3.0 with the eight-speed automatic, not the later turbo four. The [U.S. brochure](https://www.auto-brochures.com/makes/BMW/X3/BMW_US%20X3_2012.pdf), [BMW equipment matrix](https://s3.amazonaws.com/bmwmedia.iconicweb.com/mediasite/specs/2012_X3_MSRP_and_Equipment_Jan_2012.pdf) and [matched U.S. listing](https://bringatrailer.com/listing/2012-bmw-x3-3/) establish the body and 17 × 8 Style 306 with 245/55R17. The [BMW owner's manual](https://www.manuals.ca/bmw/x3-2012/manual?p=241) documents the separate inner stop and reverse positions. The study keeps walnut bronze, a shorter and narrower two-row body, closed opaque roof, shallower kidneys, swept split rear lamps and neighboring exhaust tips on the driver's side. Lamp internals, hatch transmission, equipment details and wheel faces are stylized on both cars; original signed mounts, cockpit overlays, model bindings and physics are unchanged.

### UK launch F11 Touring and Italian launch E87 five-door

- **Dune Clover 2010** represents the [BMW UK launch 520d SE Touring](https://www.press.bmwgroup.com/united-kingdom/article/attachment/T0084355EN_GB/131052), not a saloon, M Sport, all-wheel drive or automatic. UK launch equipment establishes the six-speed manual and standard Style 236 17-inch V-spoke; use the [BMW wheel photograph and parts diagram](https://shop.bmw.co.uk/product/genuine-alloy-wheel-x1-17-v-spoke-236-rim-36-11-6-780-720) rather than the optional 327. The [period road-test photos](https://www.autoexpress.co.uk/car-reviews/17870/bmw-5-series-touring) supply the shared front, rear and side forms, paired with the [right-hand-drive manual SE reference](https://www.carandclassic.com/l/C1776059). Long roof, rails, short rear spoiler, rear wiper, distinct outer and liftgate lenses, two low left pipes, and right-hand-drive manual cabin. The [early 520d's rear-exhaust diagram](https://www.realoem.com/bmw/enUS/showparts?diagId=18_0897&id=MX12-EUR-09-2010-F11-BMW-520d) corroborates two tips. Preserve the game texture's cold storm-silver and aged machined alloy.
- **Sierra Clover 2004** is the [Italian launch 116i Eletta](https://www.press.bmwgroup.com/italy/article/detail/T0017296IT/dal-18-settembre-2004-il-piacere-di-guidare-entra-anche-nel-segmento-delle-compatte-definiti-equipaggiamenti-e-prezzi-della-nuova-bmw-serie-1?language=it), with the five-speed, standard fog lamps and painted exterior trim, not Attiva's xenons or sports chassis. The [early 116i photo set](https://www.chceauto.pl/bmw-1-16i-116km-2005-19947/foto15/) establishes the matching front, profile and rear body proportions; its alloys do not set the Italian base wheel fit. The [launch tire matrix](https://myair-bdr.bmwgroup.com/static/manual/RadReif/RadReif/00/mj2004/e87_2004.htm) and [OEM cover diagram](https://shop.bmw.co.uk/product/genuine-wheel-trim-cover-16-36-13-6-777-787) supply the 195/55 R16 covered steel wheel geometry; the cover shape is stylized. Compact hatch, stock dark blue slate, a left-hand-drive manual cabin, parked rear wiper, tall rear quarter lenses with clear inserts and a single low left outlet.
- These two editable exports preserve the raw stock physics/camera and document bindings. Both original bodies face +Z with legacy side names reversed; all eight axle/lamp poses are normalized by signed chassis X without moving their physical attachment points. Replacement lamps have separately driven head, running, brake, reverse and left/right signal channels. Car Design Studio and browser render QA do not measure phone hardware performance.

### Early battery-electric hatchbacks: BMW i3 Atelier and Nissan LEAF SV

- **Milkweed 60** is the [European launch BMW i3 I01](https://newsroom.bmwgroup.com/global/the-bmw-i3) battery-electric Atelier, not the range extender or later i3s. The [launch price list](https://www.bimmertoday.de/wp-content/uploads/BMW-i3-Preis-Liste-2013-REX.pdf#page=7) specifies square 155/70 R19 tires on narrow Style 427 wheels. The BMW studio photos supply the front, rear and side reference, including short overhangs, opposing door seams and dark trim. Retain the stock iris body, dark charcoal hood/deck/roof and muted bronze wheel finish. The pair of sealed kidney-shaped inserts is geometry, not an open mesh grille. The [BMW I01 lighting training diagram](https://www.manualslib.com/manual/1750353/Bmw-I3.html?page=61) separates closed-hatch tail, brake and turn lights from the reverse segments in the lower bumper; the model implements that split, not the open-hatch substitute circuits.
- **Rue** is the U.S. [2011 Nissan LEAF SV ZE0](https://usa.nissannews.com/en-US/releases/2011-nissan-leaf-press-kit-3), 24 kWh on five-spoke 205/55 R16, not SL or a later model year. The [Nissan order announcement](https://usa.nissannews.com/en-US/releases/nissan-leaf-reservationists-move-one-step-closer-to-an-emission-free-future-as-order-specification-phase-begins) assigns the photovoltaic spoiler panel and front fogs to SL; this car has the plain rear spoiler and no fogs. The [SV front/side reference](https://www.carsdirect.com/nissan/leaf/2011/pictures) and [period shared-body photo gallery](https://www.greencarreports.com/news/1047577_2011-nissan-leaf-live-photos) show the enclosed nose, raised outboard lenses, central charging lid, five doors and tall pillar optics. The latter gallery shows a trim with extra roof hardware, not used here. The [owner manual](https://owners.nissanusa.com/content/techpub/ManualsAndGuides/LEAF/2011/2011-LEAF-owner-manual.pdf) documents reverse in the rear combination lamp. Keep stock cobalt enamel with the matched silver wheel faces; the separate closed nose charge lid is a trimmed physical panel. The [fidelity checklist](studio-fidelity-checklist.md) gates this measured LEAF profile before roster export.
- Both retain the existing cockpit, dynamics, wheel and optical mounts. Raw i3 is +Z with legacy side names, while the LEAF is −Z and requires the existing half-turn normalization. Both exports have six independent functional light roles and no tailpipes. The optics and glazing represent closed vehicles; emblem geometry, powered panel motion and exact control textures in the editable cabin are out of scope.

### Early German city cars: Audi A2 TDI and Volkswagen take up!

- **Tormentil 2000** is the [September 2000 Audi A2 1.4 TDI](https://www.audi.de/dam/nemo/customer-area/more-information/predecessor-models/a2/pdf/a2_14und14tdi_55_kw.pdf) with the 55 kW AMF, five-speed, 175/60 R15 and solid roof. It is neither the narrower 1.2 TDI nor the later FSI/90 PS/colour.storm. The [Audi archive](https://www.audi.com/en/media-releases/leading-light-25-years-audi-a2-16857) and [Audi body and glazing diagram, p. 13](https://emea-dam.audi.com/adobe/assets/urn%3Aaaid%3Aaem%3Adf973be7-c55c-49f6-9108-c3ed2d7e7510/original/as/Audi_Modelle_bis_2006_DE.pdf#page=13) supply the tapered four-door shell, split backlight and low Aero bridge. The base 15-inch trim is a 10-scallop steel cover modeled from the [original 8Z0601147A face](https://shop.ahw-shop.de/original-audi-radzierkappe-15-zoll-radkappe-avussilber-radzierblende-kappe-8z0601147az17?c=2218); period trim colors are retained from the original game textures.
- **Roundhead Clover 2011** is the [German launch take up!](https://www.volkswagen-newsroom.com/de/up-die-fahrvorstellung-3071/download) with two side doors, 44 kW/60 PS, manual transmission and 165/70 R14 covered steel wheels. The [period base-trim photographs](https://www.autoexpress.co.uk/volkswagen/up/18640/volkswagen-take) show the dark mirrors and pulls, low bumper mouth, upright dark hatch, cab-side tail towers and six broad openings in the stock hubcap. Use the German LHD manual and stock dark red game finish, not the RHD press photo interior, higher-trim fogs or four-door shell.
- Both retain the existing game physics, cameras, original material palettes and all eight stock optical and wheel attachment poses. Pack headlights, running lights, stop lamps, backup lamps and left/right turn signals remain independently driven. Deck seals and the small lens subdivisions are stylized; no mobile-hardware performance claims.
