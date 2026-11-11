# mxmlc in a box for building loader.swf. Run it with bun run build.
FROM eclipse-temurin:17-jre

ARG FLEX_VERSION=4.16.1
ARG FLEX_SHA256=17fda7ac8d3e476cad3127f345455ef316acfb87c6f4322e5897bd8d9b09388e
ARG PLAYERGLOBAL_VERSION=27.0
ARG PLAYERGLOBAL_SHA256=4e4cbe1a936a25c405f988293033b50a31a00f23ed6e2401ba5563a4e95b8263

ENV FLEX_HOME=/opt/flex
ENV PLAYERGLOBAL_HOME=/opt/flex/frameworks/libs/player

RUN apt-get update \
  && apt-get install -y --no-install-recommends curl ca-certificates \
  && rm -rf /var/lib/apt/lists/* \
  && curl -fsSL -o /tmp/flex.tar.gz \
    "https://archive.apache.org/dist/flex/${FLEX_VERSION}/binaries/apache-flex-sdk-${FLEX_VERSION}-bin.tar.gz" \
  && echo "${FLEX_SHA256}  /tmp/flex.tar.gz" | sha256sum -c - \
  && mkdir -p "$FLEX_HOME" \
  && tar -xzf /tmp/flex.tar.gz -C "$FLEX_HOME" --strip-components=1 \
  && rm /tmp/flex.tar.gz \
  && mkdir -p "$PLAYERGLOBAL_HOME/$PLAYERGLOBAL_VERSION" \
  && curl -fsSL -o "$PLAYERGLOBAL_HOME/$PLAYERGLOBAL_VERSION/playerglobal.swc" \
    "https://raw.githubusercontent.com/nexussays/playerglobal/master/${PLAYERGLOBAL_VERSION}/playerglobal.swc" \
  && echo "${PLAYERGLOBAL_SHA256}  $PLAYERGLOBAL_HOME/$PLAYERGLOBAL_VERSION/playerglobal.swc" | sha256sum -c -

COPY scripts/compile.sh /usr/local/bin/compile-loader

ENTRYPOINT ["compile-loader", "/src", "/out/loader.swf"]
