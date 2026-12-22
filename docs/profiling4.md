# Geometry optimisation, intermediate build

These counts refer to the first geometry test. The final geometry and live frame rates are documented in [Performance](../PERFORMANCE.md) and [the final CPU log](validation4/proof4.log).

The original 1920 × 1080 walkthrough in `docs/validation4/walk4-before.json` recorded 26.7 fps in control, 29.4 fps around the gate and 59.3 fps in the hall on Iris Xe. Its adaptive internal width ranged from 1094 to 1651 pixels. Control also includes time waiting for the dial sequence, where the normal idle resolution returns. These averages do not isolate motion, scene geometry or shader costs.

## CPU checks

Run `node tools/profiling4.cjs` from the project root. The test builds the actual scene geometry with a deterministic random seed and a mock buffer sink. It compares Q2 main-view submissions before and after the new static ranges and depth threshold. The raw counts include colour, glass and depth. They exclude lights' shadow maps, particles, the water effect and post-processing. The test uses an initial static pose, no GPU context and no animation steps.

| Probe | Colour before → after | Depth before → after | Draws before → after |
|---|---:|---:|---:|
| Desk at z 15.92, 42° console | 687,495 → 331,596 | 140,952 → 19,863 | 271 → 240 |
| Desk at z 16.62, 51° after console | 701,457 → 342,587 | 142,213 → 19,947 | 319 → 280 |
| Gate at z 11.2, doors shut | 466,909 → 305,294 | 131,094 → 17,893 | 160 → 141 |
| Gate at z 11.2, passage visible | 510,371 → 310,194 | 150,082 → 22,119 | 194 → 172 |
| Ramp at z 4 | 438,125 → 306,761 | 128,059 → 17,267 | 102 → 92 |
| Close at z 1.9 | 554,771 → 297,119 | 127,063 → 17,175 | 88 → 82 |
| Off-axis at C-1 | 475,899 → 475,899 | 133,684 → 18,483 | 191 → 170 |

The scene geometry buffers grew from 75,424,340 to 82,195,262 bytes, an additional 6.46 MiB. The first `ni` entries of each index buffer matched the unspecialized scene compile in full.

The test checked 2,426,311 triangle and eye-box combinations. All 1,485,394 omissions were back-facing for every corner of the eye box or wholly outside one of the five planes bounding the shared view cone. The other camera checks covered 12,000 random rotations, lens settings, roll and projection jitter. All 1,076 accepted poses had four corner rays within bounds. Wide lenses, sideways views, upward turns and out-of-bounds eyes fell back as expected.

## Scope and limitations

The extra ranges preserve the order of retained triangles. The renderer selects them only on direct opaque passes at Q0–2 within the three eye boxes. Dynamic parts, transparent surfaces, cutouts, reflections, shadow maps and higher settings keep their usual colour or shadow geometry. A separate depth prepass now includes only triangles above 0.02 square metres. Small triangles still write depth in the colour pass.

These are geometry counts. They cannot establish an fps improvement. Validate the final image and timings on the target GPU, particularly at the desk, during iris travel and when crossing z 6 or turning away from the gate. Reducing the prepass can increase fragment shading in scenes with many small occluders.
