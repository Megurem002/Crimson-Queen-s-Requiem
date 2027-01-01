extends CharacterBody2D

const DASH_SPEED := 780.0
const DASH_TIME := 0.20
const HIT_IFRAMES := 0.36
const PARASOL_RANGE := 72.0
const BITE_RANGE := 44.0
const SHOT_RANGE := 260.0

@onready var sprite: Sprite2D = $Sprite
@onready var hurtbox: Area2D = $Hurtbox

var facing: Vector2 = Vector2.DOWN
var facing_name: String = "s"
var sheet: Texture2D
var anim_time: float = 0.0
var pose: String = "idle"

var dashing: bool = false
var dash_timer: float = 0.0
var dash_cooldown: float = 0.0
var dash_dir: Vector2 = Vector2.DOWN

var parasol_timer: float = 0.0
var bite_timer: float = 0.0
var shot_timer: float = 0.0
var nova_timer: float = 2.4
var trap_timer: float = 5.0
var hit_flash: float = 0.0
var hurt_lock: float = 0.0
var dead_lock: bool = false
var thirst_clock: float = 0.0

signal dashed
signal melee_hit(amount: float, healed: float)
signal took_damage(amount: float, during_dash: bool)


func _ready() -> void:
	sheet = load("res://assets/sprites/queen.png")
	add_to_group("player")
	collision_layer = 2
	collision_mask = 1
	hurtbox.collision_layer = 16
	hurtbox.collision_mask = 4
	hurtbox.monitoring = true
	_show_frame(0)


func _physics_process(delta: float) -> void:
	if dead_lock or Game.dead:
		velocity = Vector2.ZERO
		_set_pose("death")
		_update_sprite(delta)
		return
	if Game.paused_for_card or not Game.hunt_running:
		velocity = Vector2.ZERO
		move_and_slide()
		_update_sprite(delta)
		return

	dash_cooldown = maxf(0.0, dash_cooldown - delta)
	parasol_timer = maxf(0.0, parasol_timer - delta)
	bite_timer = maxf(0.0, bite_timer - delta)
	shot_timer = maxf(0.0, shot_timer - delta)
	nova_timer = maxf(0.0, nova_timer - delta)
	trap_timer = maxf(0.0, trap_timer - delta)
	hit_flash = maxf(0.0, hit_flash - delta)
	hurt_lock = maxf(0.0, hurt_lock - delta)

	var input_dir := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	if _mouse_aiming():
		var aim := get_global_mouse_position() - global_position
		if aim.length() > 6.0:
			facing = aim.normalized()
			facing_name = SpriteAtlas.dir_from_vector(facing, facing_name)
	elif input_dir.length() > 0.1:
		facing = input_dir.normalized()
		facing_name = SpriteAtlas.dir_from_vector(facing, facing_name)

	if dashing:
		dash_timer -= delta
		velocity = dash_dir * DASH_SPEED
		_set_pose("dash")
		if dash_timer <= 0.0:
			dashing = false
			dash_cooldown = Game.dash_cooldown_max
	else:
		if Input.is_action_just_pressed("dash") and dash_cooldown <= 0.0:
			_begin_dash(input_dir)
		else:
			velocity = input_dir * Game.move_speed
			_set_pose("walk" if input_dir.length() > 0.1 else "idle")

	move_and_slide()
	_fire_path_weapon()
	if Input.is_action_just_pressed("bite") and bite_timer <= 0.0 and Game.path_id == "fang":
		_bite()
	if Input.is_action_just_pressed("hunger"):
		_hunger_skill()

	if Game.ward_shield > 0.0:
		Game.ward_shield = maxf(0.0, Game.ward_shield - delta * 10.0)
	_check_contact()
	_drink_nearby_pools()
	_distant_thirst(delta)
	_update_sprite(delta)
	sprite.modulate = Color(1, 0.55, 0.55) if hit_flash > 0.0 else Color.WHITE
	z_index = int(global_position.y)


func _begin_dash(input_dir: Vector2) -> void:
	dashing = true
	dash_timer = DASH_TIME
	dash_dir = input_dir.normalized() if input_dir.length() > 0.1 else facing
	if dash_dir.length() < 0.1:
		dash_dir = Vector2.DOWN
	facing = dash_dir
	facing_name = SpriteAtlas.dir_from_vector(facing, facing_name)
	dashed.emit()


func _fire_path_weapon() -> void:
	match Game.path_id:
		"hunt":
			if shot_timer <= 0.0:
				_fire_bolt(false)
			if Game.unlocked.get("trap", false) and trap_timer <= 0.0:
				_drop_trap()
		"hex":
			if shot_timer <= 0.0:
				_fire_bolt(true)
			if nova_timer <= 0.0 and Game.nova_radius > 0.0:
				_nova()
		_:
			if parasol_timer <= 0.0:
				_parasol_sweep()


func _parasol_sweep() -> void:
	parasol_timer = Game.parasol_cooldown
	_spawn_arc()
	var reach := PARASOL_RANGE + (8.0 if Game.unlocked.get("rend", false) else 0.0)
	var struck := false
	for enemy in get_tree().get_nodes_in_group("enemies"):
		if not is_instance_valid(enemy) or enemy.dead:
			continue
		var offset: Vector2 = enemy.global_position - global_position
		if offset.length() > reach:
			continue
		# Close bodies still connect while she turns. Farther hits stay in the facing arc.
		if offset.length() > 16.0 and offset.normalized().dot(facing) < 0.18:
			continue
		var dealt: float = enemy.take_hit(Game.parasol_damage, true)
		var healed: float = dealt * Game.blood_heal_ratio
		Game.heal(healed)
		struck = true
		melee_hit.emit(dealt, healed)
	if struck:
		_spawn_spray()


func _bite() -> void:
	bite_timer = Game.bite_cooldown
	_set_pose("bite")
	_spawn_bite_fx()
	var best: Node2D = null
	var best_d := BITE_RANGE
	for enemy in get_tree().get_nodes_in_group("enemies"):
		if not is_instance_valid(enemy) or enemy.dead:
			continue
		var d: float = enemy.global_position.distance_to(global_position)
		if d < best_d:
			best_d = d
			best = enemy
	if best:
		var dealt: float = best.take_hit(Game.bite_damage, true)
		var healed: float = dealt * (Game.blood_heal_ratio + 0.12)
		Game.heal(healed)
		_spawn_spray()
		melee_hit.emit(dealt, healed)


func _fire_bolt(is_hex: bool) -> void:
	shot_timer = Game.shot_cooldown
	if _mouse_aiming():
		if facing.length() < 0.1:
			return
	else:
		var target := _nearest_enemy(SHOT_RANGE)
		if target == null:
			return
		facing = (target.global_position - global_position).normalized()
		facing_name = SpriteAtlas.dir_from_vector(facing, facing_name)
	var bolt := Area2D.new()
	bolt.set_script(load("res://scripts/bolt.gd"))
	get_parent().add_child(bolt)
	bolt.global_position = global_position + Vector2(0, -20)
	bolt.launch(facing, Game.shot_damage, is_hex, Game.pierce, Game.hex_chain)


func _nova() -> void:
	nova_timer = 4.2
	if Game.unlocked.get("ward", false):
		Game.ward_shield = 16.0
	for enemy in get_tree().get_nodes_in_group("enemies"):
		if not is_instance_valid(enemy) or enemy.dead:
			continue
		if enemy.global_position.distance_to(global_position) <= Game.nova_radius:
			enemy.take_hit(Game.shot_damage * 0.85, false)
	var fx := Sprite2D.new()
	fx.texture = load("res://assets/vfx/tell_ring.png")
	fx.centered = true
	fx.global_position = global_position
	fx.modulate = Color(0.8, 0.2, 0.3, 0.8)
	get_parent().add_child(fx)
	var tw := fx.create_tween()
	tw.tween_property(fx, "modulate:a", 0.0, 0.25)
	tw.tween_callback(fx.queue_free)


func _drop_trap() -> void:
	trap_timer = 6.5
	var trap := Area2D.new()
	trap.set_script(load("res://scripts/lantern_trap.gd"))
	trap.global_position = global_position
	get_parent().add_child(trap)


func _hunger_skill() -> void:
	if not Game.spend_hunger():
		return
	match Game.path_id:
		"hunt":
			for i in range(5):
				_fire_bolt(false)
		"hex":
			var radius := 110.0 * (1.15 if Game.unlocked.get("eclipse", false) else 1.0)
			if Game.unlocked.get("ward", false):
				Game.ward_shield = 22.0
			for enemy in get_tree().get_nodes_in_group("enemies"):
				if is_instance_valid(enemy) and not enemy.dead and enemy.global_position.distance_to(global_position) <= radius:
					enemy.take_hit(Game.shot_damage * Game.frenzy_scale, false)
		_:
			for enemy in get_tree().get_nodes_in_group("enemies"):
				if not is_instance_valid(enemy) or enemy.dead:
					continue
				if enemy.global_position.distance_to(global_position) <= 70.0:
					var dealt: float = enemy.take_hit(Game.parasol_damage * Game.frenzy_scale, true)
					Game.heal(dealt * Game.blood_heal_ratio)
					_spawn_spray()


func _nearest_enemy(max_range: float) -> Node2D:
	var best: Node2D = null
	var best_d := max_range
	for enemy in get_tree().get_nodes_in_group("enemies"):
		if not is_instance_valid(enemy) or enemy.dead:
			continue
		var d: float = enemy.global_position.distance_to(global_position)
		if d < best_d:
			best_d = d
			best = enemy
	return best


func _check_contact() -> void:
	if hurt_lock > 0.0:
		return
	var closest: Node2D = null
	var closest_dist := INF
	var amount := 10.0
	for enemy in get_tree().get_nodes_in_group("enemies"):
		if not is_instance_valid(enemy) or enemy.dead:
			continue
		var radius: float = 16.0
		if "contact_radius" in enemy:
			radius = enemy.contact_radius
		var dist: float = enemy.global_position.distance_to(global_position)
		if dist <= radius + 16.0 and dist < closest_dist:
			closest = enemy
			closest_dist = dist
			amount = 10.0
			if "contact_damage" in enemy:
				amount = enemy.contact_damage
	if closest == null:
		return
	Game.apply_damage(amount)
	hit_flash = 0.18
	hurt_lock = HIT_IFRAMES
	_set_pose("hit")
	DamageNumber.burst(get_parent(), global_position, amount * (1.0 - Game.current_armor()), true)
	took_damage.emit(amount, dashing)


func _drink_nearby_pools() -> void:
	for pool in get_tree().get_nodes_in_group("blood_pools"):
		if not is_instance_valid(pool):
			continue
		if pool.global_position.distance_to(global_position) <= 22.0:
			pool.drink()


func _distant_thirst(delta: float) -> void:
	if Game.thirst_trickle <= 0.0:
		return
	thirst_clock += delta
	if thirst_clock < 0.5:
		return
	thirst_clock = 0.0
	for pool in get_tree().get_nodes_in_group("blood_pools"):
		if is_instance_valid(pool) and pool.global_position.distance_to(global_position) < 420.0:
			Game.heal(Game.thirst_trickle)
			return


func receive_forced_hit(amount: float) -> void:
	Game.apply_damage(amount)
	hit_flash = 0.18
	DamageNumber.burst(get_parent(), global_position, amount * (1.0 - Game.current_armor()), true)
	took_damage.emit(amount, dashing)


func _spawn_arc() -> void:
	var fx := Sprite2D.new()
	fx.texture = load("res://assets/vfx/parasol_arc.png")
	fx.centered = true
	fx.global_position = global_position + facing * 32.0 + Vector2(0, -24)
	fx.scale = Vector2(1.2, 1.2)
	fx.rotation = facing.angle()
	fx.z_index = z_index + 1
	get_parent().add_child(fx)
	var tw := fx.create_tween()
	tw.tween_property(fx, "modulate:a", 0.0, 0.12)
	tw.tween_callback(fx.queue_free)


func _spawn_spray() -> void:
	var fx := Sprite2D.new()
	fx.texture = load("res://assets/vfx/blood_spray.png")
	fx.centered = true
	fx.global_position = global_position + Vector2(0, -30)
	fx.z_index = z_index + 2
	get_parent().add_child(fx)
	var tw := fx.create_tween()
	tw.tween_property(fx, "position", fx.position + Vector2(0, -10), 0.22)
	tw.parallel().tween_property(fx, "modulate:a", 0.0, 0.22)
	tw.tween_callback(fx.queue_free)


func _spawn_bite_fx() -> void:
	var fx := Sprite2D.new()
	fx.texture = load("res://assets/vfx/bite.png")
	fx.centered = true
	fx.global_position = global_position + facing * 22.0 + Vector2(0, -28)
	get_parent().add_child(fx)
	var tw := fx.create_tween()
	tw.tween_property(fx, "modulate:a", 0.0, 0.16)
	tw.tween_callback(fx.queue_free)


func _set_pose(next: String) -> void:
	if pose != next:
		pose = next
		anim_time = 0.0


func _update_sprite(delta: float) -> void:
	anim_time += delta
	var row := SpriteAtlas.queen_row(facing_name)
	var col := 0
	match pose:
		"idle":
			col = int(anim_time / 0.35) % 2
		"walk":
			col = 2 + int(anim_time / 0.12) % 4
		"dash":
			col = 6
		"hit":
			col = 7
		"bite":
			col = 8
		"death":
			col = 9 + mini(1, int(anim_time / 0.2))
		_:
			col = 0
	sprite.texture = SpriteAtlas.frame(sheet, col, row)
	sprite.offset = Vector2(0, -56)


func _show_frame(col: int) -> void:
	sprite.texture = SpriteAtlas.frame(sheet, col, 0)
	sprite.offset = Vector2(0, -56)


func dash_ready_ratio() -> float:
	if dashing:
		return 0.0
	return 1.0 - clampf(dash_cooldown / Game.dash_cooldown_max, 0.0, 1.0)


func _mouse_aiming() -> bool:
	return Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT)
