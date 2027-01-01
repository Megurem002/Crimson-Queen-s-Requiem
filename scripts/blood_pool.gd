extends Area2D

var lifetime: float = 6.5
var drink_amount: float = 7.0
var drunk: bool = false


func _ready() -> void:
	add_to_group("blood_pools")
	collision_layer = 8
	collision_mask = 2
	lifetime = Game.pool_lifetime
	drink_amount = Game.drink_amount
	var sprite := Sprite2D.new()
	sprite.texture = load("res://assets/vfx/blood_pool.png")
	sprite.centered = true
	add_child(sprite)
	z_index = int(global_position.y) - 1


func _process(delta: float) -> void:
	lifetime -= delta
	modulate.a = clampf(lifetime / 1.4, 0.0, 1.0)
	if lifetime <= 0.0:
		queue_free()
		return
	var player := get_tree().get_first_node_in_group("player") as Node2D
	var pull := 70.0 if Game.unlocked.get("blood_trail", false) else 40.0
	if player and global_position.distance_to(player.global_position) < Game.pickup_radius * 0.7:
		global_position = global_position.move_toward(player.global_position, pull * delta)


func drink() -> void:
	if drunk:
		return
	drunk = true
	Game.heal(drink_amount)
	queue_free()
