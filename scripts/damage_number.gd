extends Node2D

class_name DamageNumber

var text: String = ""
var color: Color = Color(1.0, 0.94, 0.62)


static func burst(parent: Node, world_pos: Vector2, amount: float, hurt: bool) -> void:
	if parent == null or parent.get_tree() == null:
		return
	var scene := parent.get_tree().current_scene
	var host: Node = scene.get_node_or_null("HUD") if scene else null
	if host == null:
		host = parent
	var node := DamageNumber.new()
	node.text = str(maxi(1, int(round(amount))))
	node.color = Color(1.0, 0.38, 0.4) if hurt else Color(1.0, 0.94, 0.62)
	var screen := world_pos
	if host is CanvasLayer:
		screen = parent.get_viewport().get_canvas_transform() * world_pos
	node.position = screen + Vector2(randf_range(-12.0, 12.0), -70.0)
	host.add_child(node)
	var tw := node.create_tween()
	tw.tween_property(node, "position", node.position + Vector2(0, -26), 0.55)
	tw.parallel().tween_property(node, "modulate:a", 0.0, 0.55)
	tw.tween_callback(node.queue_free)


func _draw() -> void:
	var font := ThemeDB.fallback_font
	var font_size := 26
	var origin := Vector2(-28, 0)
	draw_string_outline(font, origin, text, HORIZONTAL_ALIGNMENT_CENTER, 56, font_size, 7, Color(0.04, 0.02, 0.03, 0.95))
	draw_string(font, origin, text, HORIZONTAL_ALIGNMENT_CENTER, 56, font_size, color)
