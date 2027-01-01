extends Area2D

var life: float = 7.0
var armed: bool = false


func _ready() -> void:
	var sprite := Sprite2D.new()
	sprite.texture = load("res://assets/buildings/ward_lantern.png")
	sprite.centered = true
	sprite.offset = Vector2(0, -20)
	sprite.scale = Vector2(0.6, 0.6)
	add_child(sprite)
	z_index = int(global_position.y)


func _process(delta: float) -> void:
	life -= delta
	if life <= 0.0:
		queue_free()
		return
	if life < 6.4:
		armed = true
	if not armed:
		return
	for enemy in get_tree().get_nodes_in_group("enemies"):
		if is_instance_valid(enemy) and not enemy.dead and enemy.global_position.distance_to(global_position) < 28.0:
			enemy.take_hit(16.0, false)
			queue_free()
			return
