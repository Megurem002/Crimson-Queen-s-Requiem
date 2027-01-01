extends CharacterBody2D

var max_hp: float = 420.0
var hp: float = 420.0
var dead: bool = false
var contact_damage: float = 14.0
var contact_radius: float = 28.0
var speed: float = 46.0

var sheet: Texture2D
var pose: String = "idle"
var attack_index: int = 0
var cooldown: float = 1.6
var tell_time: float = 0.0
var resolving: bool = false
var tell_kind: String = ""
var tell_dir: Vector2 = Vector2.DOWN
var tell_origin: Vector2 = Vector2.ZERO
var tell_node: Node2D
var hit_flash: float = 0.0

@onready var sprite: Sprite2D = $Sprite

signal telegraph_started(kind: String)
signal telegraph_resolved(kind: String, hit_player: bool)


func _ready() -> void:
	add_to_group("enemies")
	add_to_group("elites")
	add_to_group("boss")
	collision_layer = 4
	collision_mask = 1
	sheet = load("res://assets/sprites/crusader.png")
	_show_pose("idle")
	Game.boss_active = true


func _physics_process(delta: float) -> void:
	if dead:
		return
	if Game.paused_for_card or not Game.hunt_running:
		velocity = Vector2.ZERO
		return
	hit_flash = maxf(0.0, hit_flash - delta)
	sprite.modulate = Color(1, 0.6, 0.6) if hit_flash > 0.0 else Color.WHITE
	var player := get_tree().get_first_node_in_group("player") as Node2D
	if player == null:
		return

	if tell_time > 0.0:
		tell_time -= delta
		velocity = Vector2.ZERO
		if tell_time <= 0.0:
			_resolve_tell(player)
		move_and_slide()
		z_index = int(global_position.y)
		return

	cooldown -= delta
	var to_player := player.global_position - global_position
	if to_player.length() > 70.0:
		velocity = to_player.normalized() * speed
		pose = "idle"
	else:
		velocity = Vector2.ZERO
	if cooldown <= 0.0:
		_begin_tell(player)
	move_and_slide()
	_show_pose(pose)
	z_index = int(global_position.y)


func take_hit(amount: float, _melee: bool) -> float:
	if dead:
		return 0.0
	hp -= amount
	hit_flash = 0.16
	pose = "hit"
	DamageNumber.burst(get_parent(), global_position, amount, false)
	if hp <= 0.0:
		_die()
	return amount


func force_tell(kind: String, player: Node2D) -> void:
	tell_kind = kind
	_arm_tell(player)


func _begin_tell(player: Node2D) -> void:
	var kinds := ["arc", "charge", "slam"]
	tell_kind = kinds[attack_index % kinds.size()]
	attack_index += 1
	_arm_tell(player)


func _arm_tell(player: Node2D) -> void:
	tell_origin = global_position
	tell_dir = (player.global_position - global_position).normalized()
	if tell_dir.length() < 0.1:
		tell_dir = Vector2.DOWN
	tell_time = 1.25
	resolving = true
	cooldown = 2.4
	pose = tell_kind
	_show_pose(pose)
	_spawn_tell_visual()
	telegraph_started.emit(tell_kind)


func _spawn_tell_visual() -> void:
	if tell_node:
		tell_node.queue_free()
	tell_node = Node2D.new()
	get_parent().add_child(tell_node)
	var sprite_tell := Sprite2D.new()
	sprite_tell.centered = true
	match tell_kind:
		"charge":
			sprite_tell.texture = load("res://assets/vfx/tell_lane.png")
			sprite_tell.rotation = tell_dir.angle()
			sprite_tell.scale = Vector2(1.15, 1.35)
			tell_node.global_position = tell_origin + tell_dir * 90.0
		"slam":
			sprite_tell.texture = load("res://assets/vfx/tell_ring.png")
			sprite_tell.scale = Vector2(1.35, 1.7)
			tell_node.global_position = tell_origin
		_:
			sprite_tell.texture = load("res://assets/vfx/tell_arc.png")
			sprite_tell.rotation = tell_dir.angle()
			sprite_tell.scale = Vector2(1.35, 1.35)
			tell_node.global_position = tell_origin + tell_dir * 36.0
	tell_node.add_child(sprite_tell)
	tell_node.z_index = 24


func _resolve_tell(player: Node2D) -> void:
	var hit := _player_in_tell(player)
	if hit:
		Game.apply_damage(22.0)
		DamageNumber.burst(get_parent(), player.global_position, 22.0 * (1.0 - Game.current_armor()), true)
		if player.has_method("receive_forced_hit"):
			player.hit_flash = 0.2
	if tell_kind == "charge":
		global_position += tell_dir * 70.0
	if tell_node:
		tell_node.queue_free()
		tell_node = null
	resolving = false
	pose = "idle"
	telegraph_resolved.emit(tell_kind, hit)


func _player_in_tell(player: Node2D) -> bool:
	var offset: Vector2 = player.global_position - tell_origin
	match tell_kind:
		"slam":
			return offset.length() <= 78.0
		"charge":
			var along := offset.dot(tell_dir)
			var side := absf(offset.cross(tell_dir))
			return along > 0.0 and along < 170.0 and side < 22.0
		_:
			if offset.length() > 92.0 or offset.length() < 8.0:
				return false
			return offset.normalized().dot(tell_dir) > 0.25


func player_in_active_tell(player: Node2D) -> bool:
	if tell_time <= 0.0:
		return false
	return _player_in_tell(player)


func _die() -> void:
	dead = true
	Game.kills += 1
	Game.boss_active = false
	collision_layer = 0
	collision_mask = 0
	if tell_node:
		tell_node.queue_free()
	_show_pose("death")
	var gem := Area2D.new()
	gem.set_script(load("res://scripts/gem.gd"))
	gem.global_position = global_position
	gem.value = 12
	get_parent().add_child(gem)
	var pool := Area2D.new()
	pool.set_script(load("res://scripts/blood_pool.gd"))
	pool.global_position = global_position
	get_parent().add_child(pool)
	if Game.path_id == "hex":
		Game.heal(3.5)
	var tw := create_tween()
	tw.tween_interval(0.4)
	tw.tween_callback(func() -> void:
		if Game.district == "cathedral":
			Game.complete_district()
		queue_free()
	)


func _show_pose(next: String) -> void:
	if sheet == null or sprite == null:
		return
	var col := 0
	match next:
		"arc":
			col = 2
		"charge":
			col = 3
		"slam":
			col = 4
		"hit":
			col = 5
		"death":
			col = 6
		_:
			col = 0
	var at := AtlasTexture.new()
	at.atlas = sheet
	at.region = Rect2(col * 192, 0, 192, 192)
	sprite.texture = at
	sprite.offset = Vector2(0, -80)
