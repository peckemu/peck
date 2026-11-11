#!/bin/sh
# Builds loader.swf with mxmlc.
set -eu

SOURCE=${1:?source folder}
OUTPUT=${2:?output file}

LOG=$(mktemp)
trap 'rm -f "$LOG"' EXIT

java -Xmx1g -Dflexlib="$FLEX_HOME/frameworks" -jar "$FLEX_HOME/lib/mxmlc.jar" \
  -load-config="$FLEX_HOME/frameworks/flex-config.xml" \
  -target-player=27.0 \
  -swf-version=38 \
  -static-link-runtime-shared-libraries=true \
  -strict=true \
  -warnings=true \
  -optimize=true \
  -debug=false \
  -source-path="$SOURCE" \
  -output="$OUTPUT" \
  "$SOURCE/PeckLoader.as" 2>&1 | tee "$LOG"

if grep -q "Warning:" "$LOG" || [ ! -s "$OUTPUT" ]; then
  rm -f "$OUTPUT"
  echo "loader.swf has warnings" >&2
  exit 1
fi
