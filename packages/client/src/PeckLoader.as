package
{
	import flash.display.Sprite;
	import flash.display.StageAlign;
	import flash.display.StageScaleMode;
	import flash.events.Event;
	import flash.system.Security;
	import flash.text.TextField;
	import flash.text.TextFieldAutoSize;
	import flash.text.TextFormat;

	import features.afk.Afk;
	import loader.ClientLoader;
	import logger.Logger;

	/**
	 * Loads the game client for the page
	 */
	[SWF(width="900", height="550", backgroundColor="#000000", frameRate="24")]
	public class PeckLoader extends Sprite
	{
		/**
		 * Flashvar holding the client's address
		 */
		public static const CLIENT_URL:String = "client_url";

		/**
		 * Waits for the stage before starting
		 */
		public function PeckLoader()
		{
			super();
			if (stage) start();
			else addEventListener(Event.ADDED_TO_STAGE, start);
		}

		/**
		 * Sets up the stage and loads the client
		 * @param event the loader joined the stage
		 */
		private function start(event:Event = null):void
		{
			removeEventListener(Event.ADDED_TO_STAGE, start);
			Security.allowDomain("*");
			stage.scaleMode = StageScaleMode.NO_SCALE;
			stage.align = StageAlign.TOP_LEFT;

			var flashVars:Object = copy(loaderInfo.parameters);
			Logger.configure(flashVars);
			var url:String = flashVars[CLIENT_URL];
			if (!url)
			{
				show("No client address was given");
				return;
			}

			var client:ClientLoader = new ClientLoader(flashVars, failed);
			addChild(client);
			client.open(url);
			new Afk(stage).start();
		}

		/**
		 * Tells the player the game couldn't load
		 * @param reason what went wrong
		 */
		private function failed(reason:String):void
		{
			Logger.write("Client failed to load", reason);
			show("The game couldn't load");
		}

		/**
		 * Puts a message in the middle of the stage
		 * @param text what to say
		 */
		private function show(text:String):void
		{
			var message:TextField = new TextField();
			message.defaultTextFormat = new TextFormat("_sans", 16, 0xffffff);
			message.autoSize = TextFieldAutoSize.LEFT;
			message.selectable = false;
			message.text = text;
			message.x = (stage.stageWidth - message.width) / 2;
			message.y = (stage.stageHeight - message.height) / 2;
			addChild(message);
		}

		/**
		 * A plain copy of the page's flashvars
		 * @param parameters what the page passed in
		 */
		private static function copy(parameters:Object):Object
		{
			var result:Object = {};
			for (var key:String in parameters) result[key] = parameters[key];
			return result;
		}
	}
}
