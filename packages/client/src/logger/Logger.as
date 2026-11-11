package logger
{
	/**
	 * Traces only in debug mode
	 */
	public class Logger
	{
		/**
		 * Flashvar that turns debug mode on
		 */
		public static const FLAG:String = "debug";

		/**
		 * Whether debug mode is on
		 */
		public static var on:Boolean = false;

		/**
		 * Turns debug mode on from the page's flashvars
		 * @param flashVars what the page passed in
		 */
		public static function configure(flashVars:Object):void
		{
			var value:String = String(flashVars[FLAG]);
			on = value == "1" || value == "true";
		}

		/**
		 * Traces the parts in debug mode
		 * @param parts what to write
		 */
		public static function write(...parts):void
		{
			if (on) trace.apply(null, parts);
		}
	}
}
