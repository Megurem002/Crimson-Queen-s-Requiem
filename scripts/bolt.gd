extends Area2D

var velocity: Vector2 = Vector2.RIGHT * 280.0
var damage: float = 11.0
var pierce_left: int = 0
var chain_left: int = 0
var life: float = 1.3
var hit_ids: Dictionary = {}


func launch(direction: Vector2, shot_damage: float, is_hex: bool, pierce: int, chain: int) -> void:
	velocity = direction.normalized() * (340.0 if is_hex else 440.0)
	damage = shot_damage
	pierce_left = pierce
	chain_left = chain
	rotation = direction.angle()
	var sprite := Sprite2D.new()
	sprite.texture = load("res://assets/vfx/hex_bolt.png" if is_hex else "res://assets/vfx/bolt.png")
	sprite.centered = true
	add_child(sprite)
	collision_layer = 0
	collision_mask = 4
	monitoring = true
	var shape := CollisionShape2D.new()
	var circle := CircleShape2D.new()
	circle.radius = 6.0
	shape.shape = circle
	add_child(shape)
	body_entered.connect(_on_body_entered)
	z_index = int(global_position.y) + 2


func _physics_process(delta: float) -> void:
	global_position += velocity * delta
	life -= delta
	if life <= 0.0:
		queue_free()


func _on_body_entered(body: Node) -> void:
	if not body.is_in_group("enemies") or body.dead:
		return
	var id := body.get_instance_id()
	if hit_ids.has(id):
		return
	hit_ids[id] = true
	var dealt := damage
	if body.is_in_group("elites"):
		dealt += Game.silver_bonus
	body.take_hit(dealt, false)
	if Game.path_id == "hunt":
		Game.heal(dealt * Game.blood_heal_ratio)
	if chain_left > 0:
		chain_left -= 1
		_chain_from(body)
	if pierce_left > 0:
		pierce_left -= 1
	else:
		queue_free()


func _chain_from(from_enemy: Node2D) -> void:
	var best: Node2D = null
	var best_d := 90.0
	for enemy in get_tree().get_nodes_in_group("enemies"):
		if not is_instance_valid(enemy) or enemy.dead or enemy == from_enemy:
			continue
		var d: float = enemy.global_position.distance_to(from_enemy.global_position)
		if d < best_d:
			best_d = d
			best = enemy
	if best:
		best.take_hit(damage * 0.6, false)
