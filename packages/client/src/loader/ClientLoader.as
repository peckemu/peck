package loader
{
	import flash.display.Loader;
	import flash.events.ErrorEvent;
	import flash.events.Event;
	import flash.events.IOErrorEvent;
	import flash.events.SecurityErrorEvent;
	import flash.net.URLRequest;
	import flash.system.ApplicationDomain;
	import flash.system.LoaderContext;

	/**
	 * Loads the game client
	 */
	public class ClientLoader extends Loader
	{
		/**
		 * What the client starts with
		 */
		public var flashVars:Object;

		/**
		 * Told why loading failed
		 */
		private var failed:Function;

		/**
		 * @param flashVars what the page gave the loader
		 * @param failed told why loading failed
		 */
		public function ClientLoader(flashVars:Object, failed:Function)
		{
			super();
			this.flashVars = flashVars;
			this.failed = failed;
		}

		/**
		 * Starts loading the client
		 * @param url where the client lives
		 */
		public function open(url:String):void
		{
			contentLoaderInfo.addEventListener(Event.INIT, matchFrameRate);
			contentLoaderInfo.addEventListener(IOErrorEvent.IO_ERROR, fail);
			contentLoaderInfo.addEventListener(SecurityErrorEvent.SECURITY_ERROR, fail);

			load(new URLRequest(url), new LoaderContext(false, ApplicationDomain.currentDomain));
		}

		/**
		 * Runs the stage at the client's frame rate
		 * @param event the client's header was read
		 */
		private function matchFrameRate(event:Event):void
		{
			if (stage) stage.frameRate = contentLoaderInfo.frameRate;
		}

		/**
		 * Passes on why the client didn't load
		 * @param event the load error
		 */
		private function fail(event:ErrorEvent):void
		{
			failed(event.text);
		}
	}
}
