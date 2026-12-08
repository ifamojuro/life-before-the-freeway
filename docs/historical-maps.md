# Historical map sources for the three era basemaps

> **Current approach (Oct 2026):** the map now uses tiles built from four whole
> USGS sheets per era. See [Tiles from the full sheets (Oct 2026)](#tiles-from-the-full-sheets-oct-2026),
> which replaces the single-image approach. The earlier sections are kept as
> research history, so scan IDs and plans there may be out of date.

Goal: replace the stylized `MapView` background with real historical basemaps for
the three eras (~1950 · 1965 · 1985). West Oakland falls on the USGS
**"Oakland West, CA" 7.5-minute quadrangle**, which turns out to map almost
perfectly onto our eras.

## 1. USGS Historical Topographic Maps — primary recommendation (public domain)

Free, public-domain, **already georeferenced** (GeoTIFF), one file per era.
Verified direct downloads (via ScienceBase / The National Map):

| Era | Edition | GeoTIFF (georeferenced) |
|---|---|---|
| ~1950 "before" | Oakland West **1949** | https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/CA/CA_Oakland%20West_293623_1949_24000_geo.tif |
| 1965 "the takings" | Oakland West **1959** base (several printings exist, incl. photorevised states — pick the printing whose collar says the right revision year in topoView) | https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/CA/CA_Oakland%20West_293621_1959_24000_geo.tif |
| 1985 "after" | Oakland West **1993** (I-980 complete) | https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/CA/CA_Oakland%20West_102315_1993_24000_geo.tif |

Each is also available as GeoPDF (swap `/GeoTIFF/CA/` → `/PDF/CA/24000/` and add
`24000_geo.pdf`). Browse all printings visually at **topoView**:
https://ngmdb.usgs.gov/topoview/viewer/ (search "Oakland West"). The five 1959
printings differ by photo-revision year — open each in topoView and read the
collar ("PHOTOREVISED 19xx") to choose the state closest to 1965.

License: US government work, **public domain** — no attribution required
(credit "USGS Historical Topographic Map Collection" anyway).

## 2. Sanborn fire insurance maps — block-level detail (public domain)

For the neighborhood texture the topo quads can't give (individual buildings,
business footprints on 7th St), the Library of Congress has digitized Oakland
Sanborn atlases (1912 base with pasted corrections through **Nov 1951** —
essentially a ~1950 snapshot, perfect for the "before" era):

- Collection: https://www.loc.gov/collections/sanborn-maps/?all=true&fa=access-restricted:false|location:california|location:alameda+county|location:oakland
- Example volume: https://www.loc.gov/item/sanborn00727_001/

Public domain, free to reuse. Caveat: sheets are **not georeferenced** — you'd
warp the handful of sheets covering 7th & Wood / 7th & Chestnut yourself (see
"Georeferencing" below). Best used as a zoomed-in "block view" or story-page
backdrop rather than the whole basemap.

## 3. Historical aerial photography (public domain)

Real photographs of the neighborhood, before/after the clearance — powerful for
the 1965 era where the story *is* the demolition:

- **UCSB FrameFinder** — 2.5M CA aerials, 1920s–2010, incl. Fairchild surveys
  of Oakland (1927–1965); digitized frames download free:
  https://mil.library.ucsb.edu/ap_indexes/FrameFinder/
- **USGS EarthExplorer** (free account) — "Aerial Photo Single Frames" for the
  1940s–60s, and **NHAP (National High Altitude Photography, 1980–89)** which is
  a near-exact match for the 1985 era. Public domain.
  https://earthexplorer.usgs.gov/
- **UC Berkeley aerial photo catalog** (Bay Area coverage):
  https://dpg.lib.berkeley.edu/webdb/aerial/

## 4. Supporting / thematic layers

- **HOLC "redlining" map of Oakland (1937)** — Mapping Inequality project;
  West Oakland's grades are directly relevant context for the freeway routing.
  Georeferenced tiles + GeoJSON downloads: https://dsl.richmond.edu/panorama/redlining/
  (check their license — CC BY-NC-SA — fine for this non-commercial civic project, attribution required).
- **David Rumsey Map Collection** — Oakland street maps & Thomas Bros atlases,
  high-res scans, many already georeferenced in Georeferencer:
  https://www.davidrumsey.com/ (CC BY-NC-SA 3.0 — attribution required).
- **OpenHistoricalMap** — vector historical OSM; sparse for Oakland but usable
  as a labeled street layer: https://www.openhistoricalmap.org/

## Georeferencing & integration path

1. The USGS GeoTIFFs are already georeferenced — clip to our bounding box
   (`frontend/src/lib/geo.ts` MAP_BOUNDS: 37.7985–37.8165 N, −122.3045–−122.2775 W)
   and tile them:
   ```bash
   gdalwarp -t_srs EPSG:3857 -te -122.3045 37.7985 -122.2775 37.8165 -te_srs EPSG:4326 in.tif era.tif
   gdal2tiles.py --zoom=13-18 era.tif tiles/1950/
   ```
2. Non-georeferenced scans (Sanborn sheets, aerial frames): warp with
   **Allmaps** (https://allmaps.org, IIIF, serves tiles directly) or
   **Map Warper** (https://mapwarper.net).
3. Frontend: swap `MapView`'s styled background for **MapLibre GL** with one
   raster source per era, toggled by the existing era control. Pins already
   store real lat/lng, so nothing else changes.

Because MAP_BOUNDS is a plain lat/lng box, the current pin projection will line
up with any correctly georeferenced layer without touching the data model.

---

## Implementation note (Aug 19, 2026)

The USGS quads are now **wired into the app** — the era toggle switches real
historical basemaps.

**What was done**

- `tools/build_basemaps.py` downloads the three public-domain "Oakland West"
  GeoTIFFs, reprojects them (NAD27 polyconic/TM → EPSG:4326 — PROJ applies the
  NAD27→WGS84 datum shift, ~92 m here, so don't skip it), clips to
  `MAP_BOUNDS`, and writes `frontend/public/basemaps/{1950,1965,1985}.jpg`
  (~2000×1425, ~0.7–0.9 MB each). Re-run it whenever `MAP_BOUNDS` changes.
- Era → scan mapping: **~1950** → 1949 edition (intact pre-freeway grid);
  **1965** → 1959 edition, *photorevised printing* (scan 293621 — the purple
  overprint is demolition-era change: BART on 7th St, clearance; the clean
  un-revised 1959 base is scan 293624 if a quieter look is preferred);
  **1985** → 1993 edition (I-980 built and labeled). All printings browsable in
  topoView.
- `MAP_BOUNDS` was widened (now W −122.3045, S 37.7955, E −122.2680,
  N 37.8215) so the real I-980 corridor is in frame.
- `MapView` renders the basemap on a ground-aspect-preserving plane that
  *covers* its container (like `background-size: cover`) with **pan + zoom**,
  instead of stretching the image — otherwise portrait phones would distort
  streets ~2×. Pins, tap-to-place, and the moderation tagging maps all project
  onto the same plane, so they stay glued to their streets at any container
  shape. If a basemap image fails to load, the old stylized grid renders as a
  fallback. A "USGS … public domain" credit chip shows on-map.
- **Why no MapLibre/tile pipeline (yet):** the app shows one small fixed
  extent, and the 1:24000 scans only carry ~1,200 px of detail across it —
  tiling adds serving complexity with zero added detail. A single warped image
  per era is the ceiling of the source material. If deep zoom is ever needed
  (e.g. warped Sanborn sheets), swap `MapView`'s plane for MapLibre raster/
  image sources; pins already store real lat/lng so nothing else changes.
- Seed pin coordinates were corrected to real intersections — verified against
  OSM (Nominatim/Overpass: 7th & Wood, 7th & Center, 10th & Union,
  12th & Peralta, West Oakland BART, DeFremery) and read off the georeferenced
  1949 quad for intersections the freeway/postal facility erased
  (7th & Chestnut, 8th & Chestnut, 12th & Myrtle). Reset `lbtf.db` to reseed.

**Caveats:** pin accuracy is now "correct block" quality — good enough for the
sample archive; real submissions get moderator-placed pins anyway. ~~The 1965
slot uses a photorevised printing whose exact revision year should be read off
the map collar in topoView before public launch (it's cited on-screen as
"USGS 1959 (photorev.)").~~ **Resolved (Oct 2026):** the 1965 era now uses the
1968 photorevision on all four sheets; see the tiles section below.

---

## Tiles from the full sheets (Oct 2026)

`tools/build_tiles.py` replaces the single clipped image per era with XYZ map
tiles built from **whole sheets**: Oakland West plus Oakland East, Richmond and
Briones Valley (a 2 × 2 block, about 22 × 28 km, from Alameda to Richmond and
the Berkeley hills). Each sheet is clipped to its neatline (7.5′ corners,
NAD27) so the collars and legends don't overlap, shifted to WGS84 with the
NAD27 grid (~95 m here), and mosaicked at zoom 16 (~1.9 m/px; the scans are
~2 m/px). The map overzooms past 16.

**Printings per era.** The years come from each scan's metadata (TNM products
API → `vendorMetaUrl`: imprint, aerial photo and photo-revision years).

| Era | Oakland West | Oakland East | Richmond | Briones Valley |
|---|---|---|---|---|
| ~1950 | 1949 (293623) | 1949 (293613) | 1949 (294669) | 1949 (288607) |
| 1965 | 1959, photorev. **1968** (293626) | 1959, photorev. 1968 (293616) | 1959, photorev. 1968 (294672) | 1959, photorev. 1968 (288610) |
| 1985 | 1993 (102315) | **1997** (102314) | 1993 (294665) | 1993 (300007) |

Where the years don't line up:
- **1965:** the old basemap used scan 293621, whose metadata says photorevised
  **1973**, printed 1975, so its purple overprint showed 1973 changes. Every
  sheet has a 1968 photorevision, the closest to 1965, so all four now use it.
- **1985:** no edition is from the 1980s. The 1993 editions show I-980 open
  (1985). Oakland East has no 1993 edition; its 1997 edition is built from the
  same 1993 aerial photos. (A 1980 photorevision exists for all four, but it
  predates the freeway's opening.)
- **~1950:** all four are 1949 editions from 1946 aerial photos.

**Two-tone style.** Each sheet is turned to grayscale, its area tints are
divided out (the 1993 sheets print urban areas in gray, Richmond 1993 doesn't,
the older ones use pink; without this the sheet edges show as seams), then
gray maps to ink → paper with the black point, white point and gamma in
`frontend/src/lib/mapTone.json`. Tiles are 16-step palette PNGs, about
50 MB and 3,500 tiles per era.

To change the colors: edit `mapTone.json` and re-run the builder.
