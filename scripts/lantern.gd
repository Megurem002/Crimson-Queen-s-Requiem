extends Control

var status: Label
var points_label: Label
var tree_box: VBoxContainer
var continue_button: Button


func _ready() -> void:
	_build_ui()
	_refresh()
	if OS.get_cmdline_user_args().has("--verify-week2"):
		call_deferred("_run_verify")


func _build_ui() -> void:
	var bg := ColorRect.new()
	bg.color = Color(0.05, 0.03, 0.05, 1)
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(bg)

	var title := Label.new()
	title.text = "Lantern rest"
	title.position = Vector2(48, 28)
	title.add_theme_font_size_override("font_size", 32)
	title.add_theme_color_override("font_color", Color(0.93, 0.86, 0.78))
	add_child(title)

	status = Label.new()
	status.position = Vector2(48, 78)
	status.size = Vector2(700, 70)
	status.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	status.add_theme_color_override("font_color", Color(0.82, 0.74, 0.68))
	add_child(status)

	if Game.path_id == "":
		_add_path_button("Fang", "fang", Vector2(48, 180), "Melee. Highest defense.\nBlood heal on hit.")
		_add_path_button("Hunt", "hunt", Vector2(456, 180), "Crossbow. Safer range.\nDrink ground blood.")
		_add_path_button("Hex", "hex", Vector2(864, 180), "Blood bolts. Fragile.\nPools and last-hit splash.")
	else:
		points_label = Label.new()
		points_label.position = Vector2(48, 150)
		points_label.add_theme_font_size_override("font_size", 20)
		add_child(points_label)
		var scroll := ScrollContainer.new()
		scroll.position = Vector2(48, 186)
		scroll.size = Vector2(820, 420)
		add_child(scroll)
		tree_box = VBoxContainer.new()
		tree_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		scroll.add_child(tree_box)
		continue_button = Button.new()
		continue_button.text = "Leave the lantern"
		continue_button.position = Vector2(920, 620)
		continue_button.size = Vector2(280, 48)
		continue_button.pressed.connect(_continue_night)
		add_child(continue_button)


func _add_path_button(label: String, path_id: String, pos: Vector2, body: String) -> void:
	var btn := Button.new()
	btn.text = "%s\n%s" % [label, body]
	btn.position = pos
	btn.size = Vector2(368, 168)
	btn.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	btn.add_theme_font_size_override("font_size", 20)
	btn.pressed.connect(func() -> void:
		Game.choose_path(path_id)
		get_tree().reload_current_scene()
	)
	add_child(btn)


func _refresh() -> void:
	if Game.last_lantern == "first" and Game.path_id == "":
		status.text = "The first lantern is lit. The Crimson Queen chooses how she will drink tonight."
	elif Game.last_lantern == "ward":
		status.text = "The steps are quiet. The ward beyond still keeps its lamps."
	elif Game.last_lantern == "retry":
		status.text = "The lantern holds. The hunt starts again from this rest."
	else:
		status.text = "Spend what the night has given. The dash stays as it is."
	if points_label:
		points_label.text = "Path: %s    Skill points: %d" % [Game.path_id.capitalize(), Game.skill_points]
	if tree_box:
		for child in tree_box.get_children():
			child.queue_free()
		for node in Game.tree_nodes():
			var branch: String = node.branch
			if branch != "shared" and branch != Game.path_id:
				continue
			var row := Button.new()
			var owned: bool = Game.unlocked.get(node.id, false)
			row.text = "%s — %s%s" % [node.title, node.body, "  (taken)" if owned else ""]
			row.disabled = owned or not Game.can_buy(node.id)
			row.custom_minimum_size = Vector2(780, 36)
			row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			var node_id: String = node.id
			row.pressed.connect(func() -> void:
				Game.buy_node(node_id)
				_refresh()
			)
			tree_box.add_child(row)


func _continue_night() -> void:
	if Game.path_id == "":
		return
	if Game.last_lantern == "ward_clear":
		get_tree().change_scene_to_file("res://scenes/title.tscn")
		return
	if Game.last_lantern == "ward":
		Game.district = "ward"
	elif Game.last_lantern != "retry":
		Game.district = "cathedral"
	get_tree().change_scene_to_file("res://scenes/hunt.tscn")


func _run_verify() -> void:
	var failures: PackedStringArray = PackedStringArray()
	Game.reset_night()
	Game.choose_path("hunt")
	if Game.path_id != "hunt" or Game.max_hp >= 120.0 or Game.armor >= 0.18:
		failures.append("hunt path stats were not applied")
	Game.choose_path("hex")
	if Game.max_hp >= 90.0 or Game.blood_heal_ratio > 0.01:
		failures.append("hex path stats were not applied")
	Game.choose_path("fang")
	if Game.blood_heal_ratio < 0.08:
		failures.append("fang melee heal was not applied")
	Game.skill_points = 2
	var before := Game.max_hp
	if not Game.buy_node("vitality"):
		failures.append("skill tree refused vitality")
	if Game.max_hp <= before or Game.skill_points != 1:
		failures.append("skill tree spend did not change HP or points")
	if Game.buy_node("quickdraw"):
		failures.append("fang was allowed to buy a hunt node")

	# Load hunt scenes through the tree for ward and boss checks.
	Game.district = "ward"
	Game.begin_district("ward")
	var packed: PackedScene = load("res://scenes/hunt.tscn")
	var ward = packed.instantiate()
	add_child(ward)
	await get_tree().process_frame
	await get_tree().process_frame
	var buildings := 0
	for child in ward.world.get_children():
		if child is StaticBody2D:
			buildings += 1
	if buildings < 8:
		failures.append("lantern ward buildings missing count=%d" % buildings)
	if ward.MAP_W < 56 or ward.MAP_H < 56:
		failures.append("lantern ward is still the small plaza")
	if not ward.world.y_sort_enabled:
		failures.append("lantern ward y-sort is off")
	ward.queue_free()
	await get_tree().process_frame

	Game.choose_path("fang")
	Game.district = "cathedral"
	Game.begin_district("cathedral")
	var hunt = packed.instantiate()
	add_child(hunt)
	await get_tree().process_frame
	await get_tree().process_frame
	hunt.verify_mode = true
	var boss = hunt.spawn_crusader()
	await get_tree().process_frame
	var player = hunt.player
	player.global_position = boss.global_position + Vector2(0, 36)
	boss.force_tell("slam", player)
	await get_tree().process_frame
	if boss.tell_time <= 0.0:
		failures.append("crusader telegraph did not start")
	if not boss.player_in_active_tell(player):
		failures.append("player was not inside the slam tell")
	# Dash out of the marked ground before the hit lands.
	player.global_position = boss.tell_origin + Vector2(140, 0)
	var hp_before: float = Game.hp
	boss.tell_time = 0.01
	boss._resolve_tell(player)
	if boss.player_in_active_tell(player):
		failures.append("dash-out position was still inside the tell")
	if Game.hp < hp_before:
		failures.append("leaving the tell still applied the slam")
	# Standing in a fresh tell should hurt, including during a dash.
	player.global_position = boss.global_position + Vector2(0, 30)
	Game.hp = Game.max_hp
	player.dashing = true
	boss.force_tell("slam", player)
	boss._resolve_tell(player)
	if Game.hp >= Game.max_hp:
		failures.append("standing in the tell during a dash did not hurt")
	player.dashing = false

	if failures.is_empty():
		print("VERIFY_WEEK2_PASS")
		get_tree().quit(0)
	else:
		print("VERIFY_WEEK2_FAIL")
		for line in failures:
			print(line)
		get_tree().quit(1)
