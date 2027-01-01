class_name SpriteAtlas
extends RefCounted

static func frame(sheet: Texture2D, col: int, row: int, size: int = 128) -> AtlasTexture:
	var at := AtlasTexture.new()
	at.atlas = sheet
	at.region = Rect2(col * size, row * size, size, size)
	at.filter_clip = true
	return at


static func queen_row(direction: String) -> int:
	match direction:
		"n":
			return 1
		"e":
			return 2
		"w":
			return 3
		_:
			return 0


static func dir_from_vector(v: Vector2, fallback: String = "s") -> String:
	if v.length() < 0.1:
		return fallback
	if absf(v.x) > absf(v.y):
		return "e" if v.x > 0.0 else "w"
	return "s" if v.y > 0.0 else "n"
