extends Node2D

const MAP_W := 64
const MAP_H := 64
const ENEMY_SCENE := preload("res://scenes/enemy.tscn")
const PLAYER_SCENE := preload("res://scenes/player.tscn")
const CRUSADER_SCENE := preload("res://scenes/crusader.tscn")

@onready var ground: Node2D = $Ground
@onready var world: Node2D = $World
@onready var camera: Camera2D = $Camera
@onready var hud: CanvasLayer = $HUD

var player: CharacterBody2D
var spawn_timer: float = 0.35
var intro_time: float = 4.0
var hunt_limit: float = Game.HUNT_SECONDS
var verify_mode: bool = false
var verify_log: PackedStringArray = PackedStringArray()
var card_layer: Control
var overlay: ColorRect
var overlay_label: Label
var boss_spawned: bool = false
var crusader: CharacterBody2D

var tile_cobble_a: Texture2D
var tile_cobble_b: Texture2D
var tile_stair: Texture2D
var tile_plaza: Texture2D
var tile_edge: Texture2D
var tile_ward: Texture2D
var tile_alley: Texture2D
var tile_square: Texture2D


func iso(tx: float, ty: float) -> Vector2:
	return Vector2((tx - ty) * 32.0, (tx + ty) * 16.0)


func _ready() -> void:
	tile_cobble_a = load("res://assets/tiles/cobble_a.png")
	tile_cobble_b = load("res://assets/tiles/cobble_b.png")
	tile_stair = load("res://assets/tiles/stair.png")
	tile_plaza = load("res://assets/tiles/plaza.png")
	tile_edge = load("res://assets/tiles/edge.png")
	tile_ward = load("res://assets/tiles/ward_cobble.png")
	tile_alley = load("res://assets/tiles/ward_alley.png")
	tile_square = load("res://assets/tiles/ward_square.png")
	world.y_sort_enabled = true
	ground.z_index = -20
	if Game.path_id == "":
		Game.choose_path("fang")
	if Game.district == "ward":
		_build_lantern_ward()
		hunt_limit = Game.WARD_SECONDS
	else:
		_build_cathedral_steps()
		hunt_limit = Game.HUNT_SECONDS
	_spawn_player()
	camera.target = player
	camera.global_position = player.global_position
	Game.begin_district(Game.district)
	Game.leveled_up.connect(_on_level_up)
	Game.hunt_ended.connect(_on_hunt_ended)
	if OS.get_cmdline_user_args().has("--verify"):
		verify_mode = true
		intro_time = 0.0
		hunt_limit = 8.0
		call_deferred("_run_verify")
	if OS.get_cmdline_user_args().has("--boss"):
		intro_time = 0.0
		call_deferred("spawn_crusader")
	_refresh_hud()


func _process(delta: float) -> void:
	if verify_mode:
		_refresh_hud()
		return
	if intro_time > 0.0:
		intro_time -= delta
		if Input.is_action_just_pressed("dash") or Input.is_action_just_pressed("ui_accept"):
			intro_time = 0.0
		_refresh_hud()
		return
	if Game.paused_for_card:
		_refresh_hud()
		return
	if Game.hunt_running:
		Game.hunt_time += delta
		_spawn_director(delta)
		if Game.district == "cathedral" and not boss_spawned and Game.hunt_time >= Game.BOSS_SPAWN_AT:
			spawn_crusader()
		if Game.district == "ward" and Game.hunt_time >= hunt_limit:
			Game.complete_district()
	_refresh_hud()
	_fade_prompt()


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("toggle_aim") and Game.hunt_running and not Game.paused_for_card:
		Game.click_aim = not Game.click_aim
		return
	if event.is_action_pressed("pause") and Game.hunt_running and not Game.paused_for_card:
		get_tree().paused = not get_tree().paused


func _build_cathedral_steps() -> void:
	for ty in range(MAP_H):
		for tx in range(MAP_W):
			var tile := Sprite2D.new()
			var edge := tx < 2 or ty < 2 or tx > MAP_W - 3 or ty > MAP_H - 3
			var plaza := tx >= 24 and tx <= 40 and ty >= 14 and ty <= 28
			var stairs := tx >= 29 and tx <= 35 and ty >= 28 and ty <= 54
			if edge:
				tile.texture = tile_edge
			elif plaza:
				tile.texture = tile_plaza
			elif stairs:
				tile.texture = tile_stair
			elif (tx + ty) % 2 == 0:
				tile.texture = tile_cobble_a
			else:
				tile.texture = tile_cobble_b
			tile.centered = true
			tile.position = iso(tx, ty)
			ground.add_child(tile)

	_add_building(iso(32, 9), "res://assets/buildings/cathedral.png", Vector2(90, 36), 120.0)
	_add_building(iso(10, 14), "res://assets/buildings/house_a.png", Vector2(48, 22), 70.0)
	_add_building(iso(18, 12), "res://assets/buildings/house_b.png", Vector2(48, 22), 70.0)
	_add_building(iso(46, 12), "res://assets/buildings/house_a.png", Vector2(48, 22), 70.0)
	_add_building(iso(54, 16), "res://assets/buildings/house_b.png", Vector2(48, 22), 70.0)
	_add_building(iso(8, 28), "res://assets/buildings/house_b.png", Vector2(48, 22), 70.0)
	_add_building(iso(16, 34), "res://assets/buildings/house_a.png", Vector2(48, 22), 70.0)
	_add_building(iso(48, 34), "res://assets/buildings/house_b.png", Vector2(48, 22), 70.0)
	_add_building(iso(56, 28), "res://assets/buildings/house_a.png", Vector2(48, 22), 70.0)
	_add_building(iso(10, 46), "res://assets/buildings/house_a.png", Vector2(48, 22), 70.0)
	_add_building(iso(20, 50), "res://assets/buildings/house_b.png", Vector2(48, 22), 70.0)
	_add_building(iso(44, 50), "res://assets/buildings/house_a.png", Vector2(48, 22), 70.0)
	_add_building(iso(54, 46), "res://assets/buildings/house_b.png", Vector2(48, 22), 70.0)
	_add_building(iso(12, 20), "res://assets/buildings/post.png", Vector2(40, 18), 60.0)
	_add_building(iso(52, 22), "res://assets/buildings/post.png", Vector2(40, 18), 60.0)
	_add_building(iso(22, 40), "res://assets/buildings/post.png", Vector2(40, 18), 60.0)
	_add_building(iso(42, 42), "res://assets/buildings/post.png", Vector2(40, 18), 60.0)

	for pos in [iso(25, 16), iso(39, 16), iso(25, 26), iso(39, 26), iso(28, 34), iso(36, 34), iso(28, 46), iso(36, 46), iso(32, 56), iso(18, 24), iso(46, 24)]:
		_add_prop(pos, "res://assets/buildings/lamp.png", Vector2(0, -36))
	for pos in [iso(23, 15), iso(24, 13), iso(41, 15), iso(42, 13), iso(24, 52), iso(40, 52), iso(14, 38), iso(50, 38)]:
		_add_prop(pos, "res://assets/buildings/grave.png", Vector2(0, -28))
	_add_prop(iso(28, 22), "res://assets/buildings/coffin.png", Vector2(0, -10))
	_add_prop(iso(36, 21), "res://assets/buildings/coffin.png", Vector2(0, -10))
	_add_prop(iso(32, 16), "res://assets/buildings/banner.png", Vector2(0, -32))
	_add_prop(iso(33, 54), "res://assets/buildings/broken_seal.png", Vector2(0, -16))
	_add_bounds()


func _build_lantern_ward() -> void:
	for ty in range(MAP_H):
		for tx in range(MAP_W):
			var tile := Sprite2D.new()
			var edge := tx < 2 or ty < 2 or tx > MAP_W - 3 or ty > MAP_H - 3
			var square := tx >= 26 and tx <= 38 and ty >= 26 and ty <= 38
			var alley := (tx == 14 or tx == 50 or ty == 16 or ty == 48) and not square
			if edge:
				tile.texture = tile_edge
			elif square:
				tile.texture = tile_square
			elif alley:
				tile.texture = tile_alley
			else:
				tile.texture = tile_ward
			tile.centered = true
			tile.position = iso(tx, ty)
			ground.add_child(tile)

	for ty in [8, 16, 24, 40, 48, 56]:
		_add_building(iso(8, ty), "res://assets/buildings/tenement.png", Vector2(46, 22), 64.0)
		_add_building(iso(56, ty), "res://assets/buildings/shuttered.png", Vector2(44, 20), 64.0)
	for tx in [18, 28, 38, 48]:
		_add_building(iso(tx, 8), "res://assets/buildings/tenement.png", Vector2(46, 22), 64.0)
		_add_building(iso(tx, 56), "res://assets/buildings/shuttered.png", Vector2(44, 20), 64.0)
	_add_building(iso(18, 30), "res://assets/buildings/shuttered.png", Vector2(44, 20), 64.0)
	_add_building(iso(46, 30), "res://assets/buildings/tenement.png", Vector2(46, 22), 64.0)
	_add_building(iso(32, 6), "res://assets/buildings/tenement.png", Vector2(46, 22), 64.0)
	_add_building(iso(32, 58), "res://assets/buildings/shuttered.png", Vector2(44, 20), 64.0)

	for pos in [iso(24, 24), iso(40, 24), iso(24, 40), iso(40, 40), iso(32, 20), iso(16, 32), iso(48, 32), iso(20, 44), iso(44, 18)]:
		_add_prop(pos, "res://assets/buildings/ward_lantern.png", Vector2(0, -40))
	for pos in [iso(22, 28), iso(42, 28), iso(26, 46), iso(38, 12), iso(14, 36), iso(50, 36)]:
		_add_prop(pos, "res://assets/buildings/ration_board.png", Vector2(0, -20))
	_add_bounds()


func _add_building(pos: Vector2, texture_path: String, footprint: Vector2, fade_radius: float) -> void:
	var body := StaticBody2D.new()
	body.position = pos
	body.collision_layer = 1
	body.collision_mask = 0
	body.set_script(load("res://scripts/building.gd"))
	body.fade_radius = fade_radius
	var visual := Sprite2D.new()
	visual.name = "Visual"
	visual.texture = load(texture_path)
	visual.centered = true
	visual.offset = Vector2(0, -visual.texture.get_height() * 0.35)
	body.add_child(visual)
	var roof := Sprite2D.new()
	roof.name = "Roof"
	roof.texture = visual.texture
	roof.centered = true
	roof.offset = visual.offset
	roof.modulate = Color(1, 1, 1, 0)
	body.add_child(roof)
	var shape := CollisionShape2D.new()
	var rect := RectangleShape2D.new()
	rect.size = footprint
	shape.shape = rect
	shape.position = Vector2(0, -4)
	body.add_child(shape)
	world.add_child(body)


func _add_prop(pos: Vector2, texture_path: String, offset: Vector2) -> void:
	var prop := StaticBody2D.new()
	prop.position = pos
	prop.collision_layer = 1
	prop.collision_mask = 0
	var sprite := Sprite2D.new()
	sprite.texture = load(texture_path)
	sprite.centered = true
	sprite.offset = offset
	prop.add_child(sprite)
	var shape := CollisionShape2D.new()
	var circle := CircleShape2D.new()
	circle.radius = 8.0
	shape.shape = circle
	prop.add_child(shape)
	world.add_child(prop)
	prop.z_index = int(pos.y)


func _add_bounds() -> void:
	var corners := [
		iso(1, 1), iso(MAP_W - 2, 1), iso(MAP_W - 2, MAP_H - 2), iso(1, MAP_H - 2)
	]
	for i in range(4):
		var a: Vector2 = corners[i]
		var b: Vector2 = corners[(i + 1) % 4]
		var wall := StaticBody2D.new()
		wall.collision_layer = 1
		wall.collision_mask = 0
		var shape := CollisionShape2D.new()
		var seg := SegmentShape2D.new()
		seg.a = a
		seg.b = b
		shape.shape = seg
		wall.add_child(shape)
		world.add_child(wall)


func _spawn_player() -> void:
	player = PLAYER_SCENE.instantiate()
	if Game.district == "ward":
		player.position = iso(32, 52)
	else:
		player.position = iso(32, 56)
	world.add_child(player)


func spawn_crusader() -> CharacterBody2D:
	if boss_spawned and crusader and is_instance_valid(crusader):
		return crusader
	boss_spawned = true
	crusader = CRUSADER_SCENE.instantiate()
	crusader.position = iso(32, 20)
	world.add_child(crusader)
	return crusader


func _spawn_director(delta: float) -> void:
	if Game.boss_active:
		# Adds still trickle, but the plaza stays readable.
		spawn_timer -= delta
		if spawn_timer <= 0.0:
			spawn_timer = 2.4
			if get_tree().get_nodes_in_group("enemies").size() < 8:
				_spawn_enemy(Game.hunt_time)
		return
	spawn_timer -= delta
	if spawn_timer > 0.0:
		return
	var t: float = Game.hunt_time
	var interval: float = 0.78
	var pack: int = 2
	var cap: int = 16
	if t > 40.0:
		interval = 0.64
		pack = 3
		cap = 22
	if t > 150.0:
		interval = 0.50
		pack = 3
		cap = 28
	if Game.district == "ward":
		interval *= 0.88
		cap += 4
	spawn_timer = interval
	var alive := get_tree().get_nodes_in_group("enemies").size()
	for i in range(pack):
		if alive + i >= cap:
			break
		_spawn_enemy(t)


func _spawn_enemy(t: float) -> void:
	var enemy: CharacterBody2D = ENEMY_SCENE.instantiate()
	var kind: String = "hunter"
	if t > 28.0 and randf() < 0.45:
		kind = "hound"
	enemy.setup(kind)
	var angle := randf() * TAU
	var dist := 250.0 + randf() * 70.0
	enemy.position = player.position + Vector2(cos(angle), sin(angle) * 0.55) * dist
	world.add_child(enemy)


func _on_level_up() -> void:
	if verify_mode:
		Game.paused_for_card = false
		return
	Game.paused_for_card = true
	_show_cards()


func _show_cards() -> void:
	if card_layer:
		card_layer.queue_free()
	card_layer = Control.new()
	card_layer.set_anchors_preset(Control.PRESET_FULL_RECT)
	hud.add_child(card_layer)
	var dim := ColorRect.new()
	dim.color = Color(0.04, 0.02, 0.04, 0.72)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	card_layer.add_child(dim)
	var title := Label.new()
	title.text = "The night offers a choice"
	title.position = Vector2(430, 140)
	title.add_theme_font_size_override("font_size", 28)
	card_layer.add_child(title)
	var choices := Game.card_choices()
	for i in range(choices.size()):
		var card: Dictionary = choices[i]
		var btn := Button.new()
		btn.text = "%s\n%s" % [card.title, card.body]
		btn.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		btn.position = Vector2(140 + i * 360, 230)
		btn.size = Vector2(320, 180)
		var card_id := str(card.id)
		btn.pressed.connect(func() -> void:
			Game.apply_card(card_id)
			if card_layer:
				card_layer.queue_free()
				card_layer = null
		)
		card_layer.add_child(btn)


func _on_hunt_ended(success: bool) -> void:
	if overlay:
		overlay.queue_free()
	overlay = ColorRect.new()
	overlay.color = Color(0.03, 0.02, 0.03, 0.78)
	overlay.set_anchors_preset(Control.PRESET_FULL_RECT)
	hud.add_child(overlay)
	overlay_label = Label.new()
	overlay_label.position = Vector2(240, 240)
	overlay_label.size = Vector2(800, 200)
	overlay_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	overlay_label.add_theme_font_size_override("font_size", 24)
	if success and Game.district == "cathedral":
		overlay_label.text = "The elite crusader falls.\nThe lantern beyond the steps is lit.\nPress Enter to rest."
	elif success:
		overlay_label.text = "Lantern Ward holds.\nThe rest of the night is still ahead.\nPress Enter to return to the title."
	else:
		overlay_label.text = "The Crimson Queen falls.\nThe hunt returns to the last lantern.\nPress Enter to rest."
	overlay.add_child(overlay_label)


func _refresh_hud() -> void:
	var hp_bar: ColorRect = hud.get_node("HpFill")
	var dash_bar: ColorRect = hud.get_node("DashFill")
	var hunger_bar: ColorRect = hud.get_node("HungerFill")
	var info: Label = hud.get_node("Info")
	var hint: Label = hud.get_node("Hint")
	hp_bar.size.x = 280.0 * clampf(Game.hp / maxf(Game.max_hp, 1.0), 0.0, 1.0)
	if player:
		dash_bar.size.x = 180.0 * player.dash_ready_ratio()
	hunger_bar.size.x = 180.0 * clampf(Game.hunger / Game.hunger_max, 0.0, 1.0)
	var remain: float = maxf(0.0, hunt_limit - Game.hunt_time)
	var minutes: int = int(remain) / 60
	var seconds: int = int(remain) % 60
	var place := "Lantern Ward" if Game.district == "ward" else "Cathedral Steps"
	var boss_line := ""
	if crusader and is_instance_valid(crusader) and not crusader.dead:
		boss_line = "\nElite crusader  %d / %d" % [int(crusader.hp), int(crusader.max_hp)]
	info.text = "Crimson Queen's Requiem\n%s  %s  %d:%02d\nHP %d / %d    Lv %d    XP %d/%d    Kills %d%s" % [
		place, Game.path_id.capitalize(), minutes, seconds, int(Game.hp), int(Game.max_hp), Game.level, Game.xp, Game.xp_to_level, Game.kills, boss_line
	]
	if intro_time > 0.0:
		hint.text = "The Crimson Queen leaves the last of her territory.\nThe city is lit for a hunt.\nMove: WASD / arrows    Dash: Space or Shift    Bite: F    Hunger: Q    Tab: click aim\nThe dash is short, and it does not make her safe."
	elif Game.boss_active:
		hint.text = "Read the marked ground. Dash out before the blow lands. The dash does not make her safe."
	elif Game.click_aim:
		hint.text = "Click aim is on. The Crimson Queen faces the mouse. Tab returns facing to movement."
	else:
		hint.text = "Standing still lets the pack close. Tab turns on click aim. Dash cooldown is on the bar."


func _fade_prompt() -> void:
	if Game.hunt_complete or Game.dead:
		if Input.is_action_just_pressed("ui_accept") or Input.is_key_pressed(KEY_ENTER):
			if Game.dead:
				Game.last_lantern = "retry"
				Game.dead = false
				Game.hp = Game.max_hp
			get_tree().change_scene_to_file("res://scenes/lantern.tscn")


func _run_verify() -> void:
	await get_tree().process_frame
	await get_tree().process_frame
	var failures: PackedStringArray = PackedStringArray()
	Game.choose_path("fang")

	var start := player.global_position
	Input.action_press("move_right")
	for i in range(18):
		await get_tree().physics_frame
	Input.action_release("move_right")
	if player.global_position.distance_to(start) < 12.0:
		failures.append("movement did not change position")
	else:
		verify_log.append("movement ok dist=%.1f" % player.global_position.distance_to(start))

	for i in range(20):
		await get_tree().process_frame
	if camera.global_position.distance_to(player.global_position) > 90.0:
		failures.append("camera did not follow player")
	else:
		verify_log.append("camera ok")

	Game.hp = Game.max_hp
	player.hurt_lock = 0.0
	player.dashing = true
	player.dash_timer = 0.2
	var hp_before := Game.hp
	player.receive_forced_hit(12.0)
	if Game.hp >= hp_before:
		failures.append("dash blocked damage")
	else:
		verify_log.append("dash still takes damage hp %.1f -> %.1f" % [hp_before, Game.hp])
	player.dashing = false

	for enemy in get_tree().get_nodes_in_group("enemies"):
		if is_instance_valid(enemy):
			enemy.queue_free()
	await get_tree().process_frame
	Game.hp = Game.max_hp * 0.5
	var wounded := Game.hp
	var dummy: CharacterBody2D = ENEMY_SCENE.instantiate()
	dummy.setup("hunter")
	dummy.speed = 0.0
	dummy.contact_damage = 0.0
	dummy.position = player.position + Vector2(24, 0)
	world.add_child(dummy)
	await get_tree().physics_frame
	player.parasol_timer = 0.0
	player.facing = Vector2.RIGHT
	player.facing_name = "e"
	player.hurt_lock = 1.0
	player._parasol_sweep()
	if dummy.hp >= dummy.max_hp and is_instance_valid(dummy) and not dummy.dead:
		failures.append("melee did not damage enemy")
	else:
		verify_log.append("melee ok enemy_hp=%.1f" % (dummy.hp if is_instance_valid(dummy) else 0.0))
	if Game.hp <= wounded:
		failures.append("blood heal did not restore health (hp %.1f wounded %.1f)" % [Game.hp, wounded])
	else:
		verify_log.append("blood heal ok hp %.1f -> %.1f" % [wounded, Game.hp])

	for i in range(14):
		_spawn_enemy(400.0)
	await get_tree().process_frame
	var horde := get_tree().get_nodes_in_group("enemies").size()
	if horde < 10:
		failures.append("horde spawn failed count=%d" % horde)
	else:
		verify_log.append("horde ok count=%d" % horde)

	if failures.is_empty():
		print("VERIFY_PASS")
		for line in verify_log:
			print(line)
		get_tree().quit(0)
	else:
		print("VERIFY_FAIL")
		for line in failures:
			print(line)
		for line in verify_log:
			print(line)
		get_tree().quit(1)
