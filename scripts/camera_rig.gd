extends Camera2D

@export var follow_speed: float = 8.0
@export var deadzone: Vector2 = Vector2(28, 18)

var target: Node2D
var desired_zoom: float = 1.0


func _ready() -> void:
	enabled = true
	zoom = Vector2.ONE
	position_smoothing_enabled = false


func _process(delta: float) -> void:
	if target == null:
		return
	var offset := target.global_position - global_position
	var move := Vector2.ZERO
	if absf(offset.x) > deadzone.x:
		move.x = offset.x - signf(offset.x) * deadzone.x
	if absf(offset.y) > deadzone.y:
		move.y = offset.y - signf(offset.y) * deadzone.y
	global_position += move * clampf(follow_speed * delta, 0.0, 1.0)
	global_position = global_position.round()

	var nearby := 0
	for enemy in get_tree().get_nodes_in_group("enemies"):
		if is_instance_valid(enemy) and enemy.global_position.distance_to(target.global_position) < 280.0:
			nearby += 1
	# Zoom out so a horde and at least one facade stay readable.
	# Boss tells are sized to stay on screen at the default zoom.
	desired_zoom = 1.0 if nearby < 10 else 0.5
	var z := lerpf(zoom.x, desired_zoom, clampf(4.0 * delta, 0.0, 1.0))
	# Keep integer-friendly steps.
	if absf(z - 1.0) < 0.08:
		z = 1.0
	elif absf(z - 0.5) < 0.08:
		z = 0.5
	zoom = Vector2(z, z)
