package reflect
{
	import flash.display.DisplayObject;
	import flash.display.DisplayObjectContainer;
	import flash.system.ApplicationDomain;

	/**
	 * Reaches into the game client by name and path
	 */
	public class Reflect
	{
		/**
		 * Separates the steps of a path
		 */
		public static const DOT:String = ".";

		/**
		 * A class or package variable in the client, or null
		 * @param name its qualified name
		 */
		public static function definition(name:String):Object
		{
			var domain:ApplicationDomain = ApplicationDomain.currentDomain;
			return domain.hasDefinition(name) ? domain.getDefinition(name) : null;
		}

		/**
		 * The value at a path, or null
		 * @param target where the path starts
		 * @param path steps joined by dots
		 */
		public static function get(target:Object, path:String):*
		{
			var value:* = target;
			for each (var step:String in path.split(DOT))
			{
				if (value == null) return null;

				try
				{
					value = value[step];
				}
				catch (error:ReferenceError)
				{
					return null;
				}
			}

			return value;
		}

		/**
		 * Changes the value at a path
		 * @param target where the path starts
		 * @param path steps joined by dots
		 * @param value the new value
		 */
		public static function set(target:Object, path:String, value:*):void
		{
			var owner:Object = parent(target, path);
			if (owner == null) throw new ReferenceError("Path leads nowhere");

			owner[last(path)] = value;
		}

		/**
		 * Calls the method at a path
		 * @param target where the path starts
		 * @param path steps joined by dots
		 * @param args what to pass
		 */
		public static function call(target:Object, path:String, args:Array = null):*
		{
			var owner:Object = parent(target, path);
			var method:Function = owner == null ? null : owner[last(path)] as Function;
			if (method == null) throw new ReferenceError("Path has no method");

			return method.apply(owner, args);
		}

		/**
		 * The first display object of a type inside a container, or null
		 * @param container where to look
		 * @param type the class to find
		 */
		public static function first(container:DisplayObjectContainer, type:Class):DisplayObject
		{
			for (var index:int = 0; index < container.numChildren; index++)
			{
				var child:DisplayObject = container.getChildAt(index);
				if (child is type) return child;

				var inner:DisplayObjectContainer = child as DisplayObjectContainer;
				var found:DisplayObject = inner ? first(inner, type) : null;
				if (found) return found;
			}

			return null;
		}

		/**
		 * The object holding the last step of a path, or null
		 * @param target where the path starts
		 * @param path steps joined by dots
		 */
		private static function parent(target:Object, path:String):Object
		{
			var steps:Array = path.split(DOT);
			steps.pop();

			return steps.length == 0 ? target : get(target, steps.join(DOT));
		}

		/**
		 * The last step of a path
		 * @param path steps joined by dots
		 */
		private static function last(path:String):String
		{
			return path.split(DOT).pop();
		}
	}
}
