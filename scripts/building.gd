extends Node2D

var fade_radius: float = 70.0
@onready var visual: Sprite2D = $Visual
@onready var roof: Sprite2D = $Roof


func _process(_delta: float) -> void:
	var player := get_tree().get_first_node_in_group("player") as Node2D
	if player == null:
		return
	# If the queen walks behind this set piece, fade the roof so she stays visible.
	var behind := player.global_position.y < global_position.y - 8.0
	var close := player.global_position.distance_to(global_position) < fade_radius + 40.0
	var target_a := 0.28 if behind and close else 1.0
	if roof:
		roof.modulate.a = lerpf(roof.modulate.a, target_a, 0.2)
	z_index = int(global_position.y)
