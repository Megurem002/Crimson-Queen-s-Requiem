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
	if OS.get_cmdline_user_args().has("--verify") or OS.get_cmdline_user_args().has("--hunt"):
		call_deferred("_start")


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_accept"):
		_start()


func _start() -> void:
	get_tree().change_scene_to_file("res://scenes/hunt.tscn")
