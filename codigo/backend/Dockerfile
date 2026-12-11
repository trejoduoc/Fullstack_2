FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src ./src
RUN mvn -B verify

FROM eclipse-temurin:17-jre
WORKDIR /app
RUN mkdir -p /app/data && useradd --system --uid 10001 --create-home app && chown -R app:app /app
COPY --from=build /workspace/target/nomadico-api-1.0.0.jar /app/app.jar
ENV SERVER_PORT=8080
ENV DATABASE_URL=jdbc:sqlite:/app/data/nomadico.db
EXPOSE 8080
USER 10001
ENTRYPOINT ["java", "-jar", "/app/app.jar"]