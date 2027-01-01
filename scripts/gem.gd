extends Area2D

var value: int = 2
var taken: bool = false


func _ready() -> void:
	add_to_group("gems")
	collision_layer = 8
	collision_mask = 2
	monitoring = true
	var sprite := Sprite2D.new()
	sprite.texture = load("res://assets/vfx/gem.png")
	sprite.centered = true
	add_child(sprite)
	var shape := CollisionShape2D.new()
	var circle := CircleShape2D.new()
	circle.radius = 8.0
	shape.shape = circle
	add_child(shape)
	z_index = int(global_position.y)


func _physics_process(delta: float) -> void:
	if taken:
		return
	var player := get_tree().get_first_node_in_group("player") as Node2D
	if player == null:
		return
	var dist := global_position.distance_to(player.global_position)
	if dist <= Game.pickup_radius:
		global_position = global_position.move_toward(player.global_position, 220.0 * delta)
	if dist <= 14.0:
		taken = true
		Game.add_xp(value)
		queue_free()
