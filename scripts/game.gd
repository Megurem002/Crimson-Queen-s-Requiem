extends Node

const HUNT_SECONDS := 600.0
const QUEEN_NAME := "Crimson Queen"

var hunt_time: float = 0.0
var hunt_running: bool = false
var hunt_complete: bool = false
var dead: bool = false
var paused_for_card: bool = false

var level: int = 1
var xp: int = 0
var xp_to_level: int = 8
var kills: int = 0

var max_hp: float = 120.0
var hp: float = 120.0
var move_speed: float = 148.0
var parasol_damage: float = 14.0
var parasol_cooldown: float = 0.72
var bite_damage: float = 28.0
var bite_cooldown: float = 2.4
var blood_heal_ratio: float = 0.38
var pickup_radius: float = 36.0
var armor: float = 0.18

var hunger: float = 0.0
var hunger_max: float = 100.0

var dash_cooldown_max: float = 1.25

signal hp_changed
signal xp_changed
signal hunt_ended(success: bool)
signal leveled_up


func reset_run() -> void:
	hunt_time = 0.0
	hunt_running = false
	hunt_complete = false
	dead = false
	paused_for_card = false
	level = 1
	xp = 0
	xp_to_level = 8
	kills = 0
	max_hp = 120.0
	hp = 120.0
	move_speed = 148.0
	parasol_damage = 14.0
	parasol_cooldown = 0.72
	bite_damage = 28.0
	bite_cooldown = 2.4
	blood_heal_ratio = 0.38
	pickup_radius = 36.0
	armor = 0.18
	hunger = 0.0
	hp_changed.emit()
	xp_changed.emit()


func start_hunt() -> void:
	reset_run()
	hunt_running = true


func add_xp(amount: int) -> void:
	if not hunt_running or dead:
		return
	xp += amount
	while xp >= xp_to_level:
		xp -= xp_to_level
		level += 1
		xp_to_level = int(round(xp_to_level * 1.28 + 2))
		leveled_up.emit()
	xp_changed.emit()


func apply_damage(amount: float) -> void:
	if dead or not hunt_running:
		return
	var taken: float = amount * (1.0 - armor)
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
			parasol_damage += 5.0
			parasol_cooldown = max(0.38, parasol_cooldown - 0.06)
		"bite":
			bite_damage += 8.0
			bite_cooldown = max(1.2, bite_cooldown - 0.2)
		"vitality":
			max_hp += 18.0
			hp = min(max_hp, hp + 18.0)
		"stride":
			move_speed += 12.0
		"thirst":
			blood_heal_ratio = min(0.7, blood_heal_ratio + 0.08)
		"gather":
			pickup_radius += 10.0
	paused_for_card = false
	hp_changed.emit()


func card_choices() -> Array[Dictionary]:
	var pool: Array[Dictionary] = [
		{"id": "rend", "title": "Parasol Rend", "body": "The ceremonial parasol cuts a wider, harder arc."},
		{"id": "bite", "title": "Close Bite", "body": "A nearer strike. Blood answers faster."},
		{"id": "vitality", "title": "Vitality", "body": "The Crimson Queen holds more blood in her veins."},
		{"id": "stride", "title": "Stride", "body": "Faster steps across Cathedral Steps."},
		{"id": "thirst", "title": "Thirst", "body": "Melee spray returns more health."},
		{"id": "gather", "title": "Gather", "body": "Gems and spilled blood pull from farther away."},
	]
	pool.shuffle()
	return [pool[0], pool[1], pool[2]]
