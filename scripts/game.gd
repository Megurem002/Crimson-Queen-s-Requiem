extends Node

const HUNT_SECONDS := 600.0
const WARD_SECONDS := 600.0
const QUEEN_NAME := "Crimson Queen"
const BOSS_SPAWN_AT := 75.0

var hunt_time: float = 0.0
var hunt_running: bool = false
var hunt_complete: bool = false
var dead: bool = false
var paused_for_card: bool = false
var boss_active: bool = false
var click_aim: bool = false

var path_id: String = ""
var district: String = "cathedral"
var last_lantern: String = "first"

var level: int = 1
var xp: int = 0
var xp_to_level: int = 8
var kills: int = 0
var skill_points: int = 0
var unlocked: Dictionary = {}

var level_bonus_hp: float = 0.0
var card_damage: float = 0.0
var card_speed: float = 0.0
var card_pickup: float = 0.0
var card_thirst: float = 0.0

var max_hp: float = 120.0
var hp: float = 120.0
var move_speed: float = 148.0
var parasol_damage: float = 16.0
var parasol_cooldown: float = 0.72
var bite_damage: float = 28.0
var bite_cooldown: float = 2.4
var blood_heal_ratio: float = 0.38
var pickup_radius: float = 36.0
var armor: float = 0.18
var drink_amount: float = 7.0
var pool_lifetime: float = 6.5
var shot_damage: float = 11.0
var shot_cooldown: float = 0.55
var pierce: int = 0
var nova_radius: float = 0.0
var silver_bonus: float = 0.0
var thirst_trickle: float = 0.0
var riposte_armor: float = 0.0
var guard_armor: float = 0.0
var frenzy_scale: float = 1.6
var hex_chain: int = 0
var ward_shield: float = 0.0

var hunger: float = 0.0
var hunger_max: float = 100.0
var dash_cooldown_max: float = 1.25

signal hp_changed
signal xp_changed
signal hunt_ended(success: bool)
signal leveled_up


func reset_night() -> void:
	path_id = ""
	district = "cathedral"
	last_lantern = "first"
	level = 1
	xp = 0
	xp_to_level = 8
	kills = 0
	skill_points = 0
	unlocked.clear()
	level_bonus_hp = 0.0
	card_damage = 0.0
	card_speed = 0.0
	card_pickup = 0.0
	card_thirst = 0.0
	hunger = 0.0
	dead = false
	hunt_complete = false
	paused_for_card = false
	boss_active = false
	click_aim = false
	parasol_cooldown = 0.40
	_recompute_stats()
	hp = max_hp
	hp_changed.emit()
	xp_changed.emit()


func reset_run() -> void:
	reset_night()


func begin_district(next_district: String) -> void:
	district = next_district
	hunt_time = 0.0
	hunt_running = true
	hunt_complete = false
	dead = false
	paused_for_card = false
	boss_active = false
	hp = max_hp
	hp_changed.emit()


func start_hunt() -> void:
	if path_id == "":
		choose_path("fang")
	begin_district(district)


func choose_path(next_path: String) -> void:
	path_id = next_path
	_recompute_stats()
	hp = max_hp
	hp_changed.emit()


func grant_skill_point(amount: int = 1) -> void:
	skill_points += amount


func add_xp(amount: int) -> void:
	if not hunt_running or dead:
		return
	xp += amount
	while xp >= xp_to_level:
		xp -= xp_to_level
		level += 1
		xp_to_level = int(round(xp_to_level * 1.28 + 2))
		skill_points += 1
		leveled_up.emit()
	xp_changed.emit()


func current_armor() -> float:
	var value := armor + riposte_armor
	if hunger >= 60.0:
		value += guard_armor
	return clampf(value, 0.0, 0.7)


func apply_damage(amount: float) -> void:
	if dead or not hunt_running:
		return
	if ward_shield > 0.0:
		var blocked: float = minf(ward_shield, amount)
		ward_shield -= blocked
		amount -= blocked
	var taken: float = amount * (1.0 - current_armor())
	hp = maxf(0.0, hp - taken)
	hp_changed.emit()
	if hp <= 0.0:
		dead = true
		hunt_running = false
		hunt_ended.emit(false)


func heal(amount: float) -> void:
	if dead:
		return
	var missing: float = max_hp - hp
	var used: float = minf(missing, amount)
	hp += used
	var over: float = amount - used
	if over > 0.0:
		var gain: float = over * 0.55
		if hp < max_hp * 0.4:
			gain *= 1.25
		hunger = minf(hunger_max, hunger + gain)
	hp_changed.emit()


func spend_hunger() -> bool:
	if hunger < 60.0:
		return false
	hunger -= 60.0
	hp_changed.emit()
	return true


func apply_card(card_id: String) -> void:
	match card_id:
		"rend":
			card_damage += 5.0
			parasol_cooldown = maxf(0.38, parasol_cooldown - 0.06)
			shot_cooldown = maxf(0.28, shot_cooldown - 0.04)
		"bite":
			bite_damage += 8.0
			bite_cooldown = maxf(1.2, bite_cooldown - 0.2)
		"vitality":
			level_bonus_hp += 18.0
		"stride":
			card_speed += 12.0
		"thirst":
			card_thirst += 0.08
		"gather":
			card_pickup += 10.0
	_recompute_stats()
	hp = minf(max_hp, hp + 8.0)
	paused_for_card = false
	hp_changed.emit()


func card_choices() -> Array[Dictionary]:
	var pool: Array[Dictionary] = [
		{"id": "rend", "title": "Weapon Rank", "body": "The path weapon hits harder and comes back sooner."},
		{"id": "bite", "title": "Close Bite", "body": "A nearer strike. Blood answers faster."},
		{"id": "vitality", "title": "Vitality", "body": "The Crimson Queen holds more blood in her veins."},
		{"id": "stride", "title": "Stride", "body": "Faster steps through the night streets."},
		{"id": "thirst", "title": "Thirst", "body": "Blood returns more health."},
		{"id": "gather", "title": "Gather", "body": "Gems and spilled blood pull from farther away."},
	]
	pool.shuffle()
	return [pool[0], pool[1], pool[2]]


func tree_nodes() -> Array[Dictionary]:
	return [
		{"id": "vitality", "branch": "shared", "title": "Vitality", "body": "Max HP"},
		{"id": "thirst", "branch": "shared", "title": "Thirst", "body": "Blood heal efficiency"},
		{"id": "stride", "branch": "shared", "title": "Stride", "body": "Move speed"},
		{"id": "gather", "branch": "shared", "title": "Gather", "body": "Pickup radius"},
		{"id": "rend", "branch": "fang", "title": "Rend", "body": "Parasol arc and damage"},
		{"id": "bite", "branch": "fang", "title": "Bite", "body": "Bite cooldown and heal"},
		{"id": "riposte", "branch": "fang", "title": "Riposte", "body": "Brief armor after a bite"},
		{"id": "crimson_guard", "branch": "fang", "title": "Crimson Guard", "body": "Defense while Hunger is high"},
		{"id": "frenzy", "branch": "fang", "title": "Frenzy", "body": "Hunger skill upgrade"},
		{"id": "quickdraw", "branch": "hunt", "title": "Quickdraw", "body": "Fire rate"},
		{"id": "pierce", "branch": "hunt", "title": "Pierce", "body": "Bolt pierce"},
		{"id": "trap", "branch": "hunt", "title": "Trap", "body": "Lantern trap"},
		{"id": "silver_shot", "branch": "hunt", "title": "Silver Shot", "body": "Bonus vs elites"},
		{"id": "blood_trail", "branch": "hunt", "title": "Blood Trail", "body": "Pools last longer and pull"},
		{"id": "hex_bolt", "branch": "hex", "title": "Hex Bolt", "body": "Bolt damage and chain"},
		{"id": "blood_nova", "branch": "hex", "title": "Blood Nova", "body": "Nova radius"},
		{"id": "ward", "branch": "hex", "title": "Ward", "body": "Short shield on cast"},
		{"id": "leech_sigil", "branch": "hex", "title": "Leech Sigil", "body": "Pool drink amount"},
		{"id": "eclipse", "branch": "hex", "title": "Eclipse", "body": "Hunger skill upgrade"},
	]


func can_buy(node_id: String) -> bool:
	if skill_points <= 0 or unlocked.get(node_id, false):
		return false
	for node in tree_nodes():
		if node.id == node_id:
			return node.branch == "shared" or node.branch == path_id
	return false


func buy_node(node_id: String) -> bool:
	if not can_buy(node_id):
		return false
	unlocked[node_id] = true
	skill_points -= 1
	_recompute_stats()
	hp = minf(max_hp, hp + 10.0)
	hp_changed.emit()
	return true


func complete_district() -> void:
	hunt_running = false
	hunt_complete = true
	skill_points += 2
	if district == "cathedral":
		last_lantern = "ward"
	else:
		last_lantern = "ward_clear"
	hunt_ended.emit(true)


func _recompute_stats() -> void:
	var base_hp := 120.0
	var base_armor := 0.18
	var base_heal := 0.10
	var base_speed := 148.0
	thirst_trickle = 0.0
	drink_amount = 4.0
	pool_lifetime = 4.2
	shot_damage = 11.0
	shot_cooldown = 0.34
	pierce = 0
	nova_radius = 0.0
	silver_bonus = 0.0
	riposte_armor = 0.0
	guard_armor = 0.0
	frenzy_scale = 1.6
	hex_chain = 0
	match path_id:
		"hunt":
			base_hp = 90.0
			base_armor = 0.08
			base_heal = 0.04
			base_speed = 156.0
			thirst_trickle = 0.35
			shot_damage = 12.0
			shot_cooldown = 0.30
		"hex":
			base_hp = 78.0
			base_armor = 0.04
			base_heal = 0.0
			base_speed = 150.0
			thirst_trickle = 0.22
			shot_damage = 13.0
			shot_cooldown = 0.40
			nova_radius = 0.0
		_:
			if path_id == "":
				path_id = ""
			base_hp = 120.0
			base_armor = 0.18
			base_heal = 0.10
	if unlocked.get("vitality", false):
		base_hp += 22.0
	if unlocked.get("thirst", false):
		base_heal += 0.1
		drink_amount += 3.0
	if unlocked.get("stride", false):
		base_speed += 16.0
	if unlocked.get("gather", false):
		pickup_radius = 48.0
	else:
		pickup_radius = 36.0
	if unlocked.get("rend", false):
		card_damage += 0.0
		parasol_damage = 20.0
	else:
		parasol_damage = 16.0
	if unlocked.get("bite", false):
		bite_damage = 36.0
		bite_cooldown = 1.15
	else:
		bite_damage = 28.0
		bite_cooldown = 1.35
	if unlocked.get("riposte", false):
		riposte_armor = 0.12
	if unlocked.get("crimson_guard", false):
		guard_armor = 0.1
	if unlocked.get("frenzy", false):
		frenzy_scale = 2.1
	if unlocked.get("quickdraw", false):
		shot_cooldown = maxf(0.28, shot_cooldown - 0.12)
	if unlocked.get("pierce", false):
		pierce = 2
	if unlocked.get("silver_shot", false):
		silver_bonus = 8.0
	if unlocked.get("blood_trail", false):
		pool_lifetime = 10.0
	if unlocked.get("hex_bolt", false):
		shot_damage += 5.0
		hex_chain = 1
	if unlocked.get("blood_nova", false):
		nova_radius = 78.0
	elif path_id == "hex":
		nova_radius = 0.0
	if unlocked.get("leech_sigil", false):
		drink_amount += 5.0
	if unlocked.get("eclipse", false):
		frenzy_scale = 2.0
	max_hp = base_hp + level_bonus_hp
	armor = base_armor
	blood_heal_ratio = minf(0.75, base_heal + card_thirst)
	move_speed = base_speed + card_speed
	parasol_damage += card_damage
	shot_damage += card_damage
	pickup_radius += card_pickup
	if hp > max_hp:
		hp = max_hp
