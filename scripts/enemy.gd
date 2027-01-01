extends CharacterBody2D

var kind: String = "hunter"
var max_hp: float = 28.0
var hp: float = 28.0
var speed: float = 62.0
var contact_damage: float = 9.0
var contact_radius: float = 16.0
var xp_value: int = 2
var dead: bool = false

var sheet: Texture2D
var anim_time: float = 0.0
var pose: String = "walk"
var hit_flash: float = 0.0
var attack_timer: float = 0.0
var hit_stun: float = 0.0
var knock: Vector2 = Vector2.ZERO

@onready var sprite: Sprite2D = $Sprite


func setup(enemy_kind: String) -> void:
	kind = enemy_kind
	if kind == "hound":
		max_hp = 22.0
		speed = 108.0
		contact_damage = 12.0
		contact_radius = 15.0
		xp_value = 1
		sheet = load("res://assets/sprites/hound.png")
	else:
		max_hp = 32.0
		speed = 84.0
		contact_damage = 15.0
		contact_radius = 17.0
		xp_value = 2
		sheet = load("res://assets/sprites/hunter.png")
	hp = max_hp
	if sprite:
		sprite.texture = SpriteAtlas.frame(sheet, 0, 0)
		sprite.offset = Vector2(0, -56)


func _ready() -> void:
	add_to_group("enemies")
	collision_layer = 4
	collision_mask = 1
	if sheet == null:
		setup(kind)


func _physics_process(delta: float) -> void:
	if dead:
		return
	if Game.paused_for_card or not Game.hunt_running:
		velocity = Vector2.ZERO
		return
	anim_time += delta
	hit_flash = maxf(0.0, hit_flash - delta)
	attack_timer = maxf(0.0, attack_timer - delta)
	hit_stun = maxf(0.0, hit_stun - delta)
	var player := get_tree().get_first_node_in_group("player") as Node2D
	if player == null:
		return
	if hit_stun > 0.0:
		velocity = knock
		move_and_slide()
		_update_sprite()
		sprite.modulate = Color(1, 0.45, 0.45) if hit_flash > 0.0 else Color.WHITE
		z_index = int(global_position.y)
		return
	var to_player := player.global_position - global_position
	if to_player.length() > 8.0:
		velocity = to_player.normalized() * speed
		pose = "walk"
	else:
		velocity = Vector2.ZERO
		pose = "attack"
	if to_player.length() < contact_radius + 18.0:
		pose = "attack"
		attack_timer = 0.2
	move_and_slide()
	_update_sprite()
	sprite.modulate = Color(1, 0.45, 0.45) if hit_flash > 0.0 else Color.WHITE
	z_index = int(global_position.y)


func take_hit(amount: float, melee: bool) -> float:
	if dead:
		return 0.0
	hp -= amount
	hit_flash = 0.18
	hit_stun = 0.12
	pose = "hit"
	var player := get_tree().get_first_node_in_group("player") as Node2D
	if player:
		var away := global_position - player.global_position
		knock = away.normalized() * 90.0 if away.length() > 0.1 else Vector2.RIGHT * 90.0
	DamageNumber.burst(get_parent(), global_position, amount, false)
	if melee:
		_spray_on_player()
	elif amount >= 8.0:
		_spawn_pool()
	if hp <= 0.0:
		_die()
	return amount


func _die() -> void:
	dead = true
	Game.kills += 1
	collision_layer = 0
	collision_mask = 0
	_spawn_gem()
	_spawn_pool()
	if Game.path_id == "hex":
		Game.heal(3.5)
	pose = "death"
	_update_sprite()
	var tw := create_tween()
	tw.tween_interval(0.22)
	tw.tween_callback(queue_free)


func _spawn_gem() -> void:
	var gem := Area2D.new()
	gem.set_script(load("res://scripts/gem.gd"))
	gem.global_position = global_position
	get_parent().add_child(gem)


func _spawn_pool() -> void:
	var pool := Area2D.new()
	pool.set_script(load("res://scripts/blood_pool.gd"))
	pool.global_position = global_position + Vector2(0, 6)
	get_parent().add_child(pool)


func _spray_on_player() -> void:
	pass


func _update_sprite() -> void:
	if sheet == null:
		return
	var col := 0
	match pose:
		"idle":
			col = int(anim_time / 0.35) % 2
		"walk":
			col = 2 + int(anim_time / 0.12) % 4
		"attack":
			col = 6 + int(anim_time / 0.16) % 2
		"hit":
			col = 8
		"death":
			col = 9
		_:
			col = 0
	sprite.texture = SpriteAtlas.frame(sheet, col, 0)
	sprite.offset = Vector2(0, -56)
	if kind == "hound":
		sprite.flip_h = velocity.x < 0.0
