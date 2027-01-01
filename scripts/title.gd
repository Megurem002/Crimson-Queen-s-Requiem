extends Control

@onready var backdrop: TextureRect = $Backdrop
@onready var start_button: Button = $Menu/Start
@onready var quit_button: Button = $Menu/Quit


func _ready() -> void:
	Game.reset_run()
	if ResourceLoader.exists("res://assets/title/start-screen.png"):
		backdrop.texture = load("res://assets/title/start-screen.png")
	start_button.pressed.connect(_start)
	quit_button.pressed.connect(func() -> void: get_tree().quit())
	if OS.get_cmdline_user_args().has("--verify-week2"):
		call_deferred("_start_verify_week2")
	elif OS.get_cmdline_user_args().has("--verify") or OS.get_cmdline_user_args().has("--hunt") or OS.get_cmdline_user_args().has("--boss") or OS.get_cmdline_user_args().has("--ward"):
		call_deferred("_start_hunt_direct")


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_accept"):
		_start()


func _start() -> void:
	Game.reset_night()
	Game.last_lantern = "first"
	get_tree().change_scene_to_file("res://scenes/lantern.tscn")


func _start_hunt_direct() -> void:
	Game.reset_night()
	var path := "fang"
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--path="):
			path = arg.substr(7)
	Game.choose_path(path)
	Game.district = "ward" if OS.get_cmdline_user_args().has("--ward") else "cathedral"
	if OS.get_cmdline_user_args().has("--points"):
		Game.skill_points = 3
	get_tree().change_scene_to_file("res://scenes/hunt.tscn")


func _start_verify_week2() -> void:
	Game.reset_night()
	get_tree().change_scene_to_file("res://scenes/lantern.tscn")
