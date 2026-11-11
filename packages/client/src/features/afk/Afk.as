package features.afk
{
	import flash.display.DisplayObjectContainer;
	import flash.display.Stage;
	import flash.events.Event;
	import flash.events.KeyboardEvent;
	import flash.events.MouseEvent;
	import flash.events.TimerEvent;
	import flash.text.TextField;
	import flash.utils.Dictionary;
	import flash.utils.Timer;
	import flash.utils.getTimer;

	import logger.Logger;
	import reflect.Reflect;

	/**
	 * Shows AFK on the name bars of players who stepped away
	 */
	public class Afk
	{
		/**
		 * Chat type for away updates
		 */
		public static const TYPE:int = 40;

		/**
		 * Away state for stepped away
		 */
		public static const AWAY:int = 1;

		/**
		 * Away state for back
		 */
		public static const BACK:int = 0;

		/**
		 * Idle time before going away
		 */
		public static const AFTER:int = 5 * 60 * 1000;

		/**
		 * Text on the plate
		 */
		public static const LABEL:String = "AFK";

		/**
		 * Stage the input comes through
		 */
		private var stage:Stage;

		/**
		 * Away states by user id
		 */
		private var states:Object = {};

		/**
		 * Plate text before AFK covered it, by plate
		 */
		private var originals:Dictionary = new Dictionary(true);

		/**
		 * The client's connection, or null
		 */
		private var server:Object;

		/**
		 * When the player last pressed or moved anything
		 */
		private var lastInput:int;

		/**
		 * Whether this player is away
		 */
		private var away:Boolean;

		/**
		 * Ticks every second
		 */
		private var clock:Timer = new Timer(1000);

		/**
		 * @param stage where input arrives
		 */
		public function Afk(stage:Stage)
		{
			this.stage = stage;
		}

		/**
		 * Starts watching input and the room
		 */
		public function start():void
		{
			lastInput = getTimer();
			stage.addEventListener(MouseEvent.MOUSE_MOVE, input, true);
			stage.addEventListener(MouseEvent.MOUSE_DOWN, input, true);
			stage.addEventListener(MouseEvent.MOUSE_WHEEL, input, true);
			stage.addEventListener(KeyboardEvent.KEY_DOWN, input, true);
			stage.addEventListener(Event.ENTER_FRAME, frame);
			clock.addEventListener(TimerEvent.TIMER, tick);
			clock.start();
		}

		/**
		 * Turns it all off
		 * @param error what went wrong
		 */
		private function stop(error:Error):void
		{
			Logger.write("AFK is off", error.message);
			stage.removeEventListener(MouseEvent.MOUSE_MOVE, input, true);
			stage.removeEventListener(MouseEvent.MOUSE_DOWN, input, true);
			stage.removeEventListener(MouseEvent.MOUSE_WHEEL, input, true);
			stage.removeEventListener(KeyboardEvent.KEY_DOWN, input, true);
			stage.removeEventListener(Event.ENTER_FRAME, frame);
			clock.stop();
			if (server) server.removeEventListener("OnXtReply", reply);
		}

		/**
		 * Notes the player is here
		 * @param event any mouse or key input
		 */
		private function input(event:Event):void
		{
			lastInput = getTimer();
			if (away) send(BACK);
		}

		/**
		 * Goes away after enough idle time
		 * @param event the clock ticked
		 */
		private function tick(event:TimerEvent):void
		{
			if (!away && getTimer() - lastInput >= AFTER) send(AWAY);
		}

		/**
		 * Tells the server this player's away state
		 * @param state away or back
		 */
		private function send(state:int):void
		{
			if (!connected()) return;

			try
			{
				var separator:String = Reflect.get(server, "rawProtocolSeparator");
				Reflect.call(server, "sendMessage", [[state, TYPE].join(separator)]);
				away = state == AWAY;
			}
			catch (error:Error)
			{
				stop(error);
			}
		}

		/**
		 * Draws AFK plates and keeps the connection hooked
		 * @param event a new frame
		 */
		private function frame(event:Event):void
		{
			try
			{
				connected();
				draw();
			}
			catch (error:Error)
			{
				stop(error);
			}
		}

		/**
		 * Whether the client's connection is up and listened to
		 */
		private function connected():Boolean
		{
			var current:Object = Reflect.get(Reflect.definition("gMainFrame"), "server");
			if (current == server) return server != null;

			if (server) server.removeEventListener("OnXtReply", reply);
			server = current;
			states = {};
			if (server) server.addEventListener("OnXtReply", reply, false, 0, true);
			return server != null;
		}

		/**
		 * Picks away updates out of what the server sends
		 * @param event one incoming message
		 */
		private function reply(event:Object):void
		{
			var fields:Array = event.obj as Array;
			if (!fields || fields[0] != "uc" || int(fields[4]) != TYPE) return;

			var userId:int = int(fields[2]);
			var state:int = int(fields[3]);
			if (state == AWAY) states[userId] = state;
			else delete states[userId];

			if (userId == int(Reflect.get(server, "userId"))) away = state == AWAY;
		}

		/**
		 * Puts AFK on every away avatar in the room
		 */
		private function draw():void
		{
			var views:Object = Reflect.get(Reflect.definition("avatar.AvatarManager"), "avatarViewList");
			if (!views) return;

			for each (var key:String in keys(states))
			{
				var view:Object = views[key];
				if (view) show(plate(view));
				else delete states[key];
			}

			for each (var shown:Object in keys(originals))
			{
				if (!covers(shown, views)) restore(shown);
			}
		}

		/**
		 * The keys of a map, copied out
		 * @param map an object or dictionary
		 */
		private static function keys(map:Object):Array
		{
			var found:Array = [];
			for (var key:Object in map) found.push(key);

			return found;
		}

		/**
		 * The host plate on an avatar's name bar, or null
		 * @param view the avatar in the room
		 */
		private static function plate(view:Object):DisplayObjectContainer
		{
			return Reflect.get(view, "nameBar.hostTagMC") as DisplayObjectContainer;
		}

		/**
		 * Shows AFK on a plate
		 * @param tag the host plate, or null
		 */
		private function show(tag:DisplayObjectContainer):void
		{
			if (!tag) return;

			var label:TextField = Reflect.first(tag, TextField) as TextField;
			if (!label) return;

			if (!(tag in originals)) originals[tag] = label.text;
			label.text = LABEL;
			tag.visible = true;
		}

		/**
		 * Whether an away avatar still owns a plate
		 * @param tag a plate showing AFK
		 * @param views avatars in the room
		 */
		private function covers(tag:Object, views:Object):Boolean
		{
			for (var key:String in states)
			{
				if (views[key] && plate(views[key]) == tag) return true;
			}

			return false;
		}

		/**
		 * Puts a plate back the way the client had it
		 * @param tag a plate that showed AFK
		 */
		private function restore(tag:Object):void
		{
			var container:DisplayObjectContainer = tag as DisplayObjectContainer;
			var label:TextField = container ? Reflect.first(container, TextField) as TextField : null;
			if (label) label.text = originals[tag];
			if (container) container.visible = false;
			delete originals[tag];
		}
	}
}
