FROM openjdk:8-jdk-alpine
RUN apk add curl --no-cache
ADD build/libs/*[0-9].jar app.jar
ENV JAVA_OPTS=""
ENTRYPOINT exec java $JAVA_OPTS -Djava.security.egd=file:/dev/./urandom -jar /app.jar
