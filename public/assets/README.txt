Art goes here. The game draws placeholder art in code until real files are listed in manifest.json.

TILES: export ONE png, 16 columns, 16x16 tiles, in exactly this order (row by row), save as tiles.png and add
  { "images": { "tiles": "tiles.png" } }   to manifest.json
Order (tile 1 first): grass, grass_tuft, grass_flower, path, water, sand, tree_trunk, canopy_low, canopy_top,
roof_red, roof_blue, roof_pink, wall, wall_window, door, fountain, lamp, floor_wood, floor_tile, wall_in_top,
wall_in_base, rug, bed, shelf, table, counter, mat, window_in, stool, plant, crate, blank
(canopy tiles and roofs sit above the characters; "blank" is used as the invisible collision marker.)
