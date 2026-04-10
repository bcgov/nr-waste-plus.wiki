# Backend Configuration

The backend is configured to work either on IntelliJ IDEA or Eclipse.

## Setup local development

    For a better developer experience, use IntelliJ IDEA and configure google style as the default style.

In order to run the application, you will need an instance of postgres running, it can be local, can be docker or even a remote server. Just make sure you have access to the server.

Each developer can have its own set of parameters for testing and development. For this, create a file inside the config folder (`config`) with the name **application-dev-< YOUR NAME >.yml** or **application-dev-< YOUR NAME >.properties** and replace the **< YOUR NAME >** with your username, machine name or something unique that identifies you, for example **application-dev-jsmith.yml**.

    We recommend **yml** files as they tend to be less repetitive, but it's up to you which file to use.

Also, make sure to run the application using your profile, if it's through command line, remember to pass a **--spring.profiles.active=dev-jsmith** argument, or if using IntelliJ, create a run configuration (more on that later).

## Configuring your yml/properties file

When creating your own configuration file, you can overwrite any of the entries contained on the main `configuration file`(src/main/resources/application.yml) as you wish, but the most optimal way of using it is by setting just the parameters inside the `ca.bc.gov.nrs` context, as the rest of the parameters are already defined.

Some parameters also have a link to an environment variable, that's usually used to replace its value during deployment. You will see a couple of environment variables related to the backend being referenced in the main YML configuration, and those are usually replaced when the application is deployed.

## Backend and Legacy environment variables

Here is a list of environment variables and their purpose and use:

- `SERVER_PORT`: Reconfigures the http server port. Usually omited
- `COGNITO_REGION`: Defines the OAuth2 Cognito Server region. Usually ca-central-1
- `COGNITO_USER_POOL`: Defines the OAuth2 Cognito Server user pool id.
- `POSTGRES_HOST`: The PostgreSQL server host address.
- `POSTGRES_DATABASE`: The PostgreSQL database name.
- `POSTGRES_USER`: The PostgreSQL username.
- `POSTGRES_PASSWORD`: The PostgreSQL password.
- `DATABASE_HOST`: The Oracle database host address.
- `DATABASE_PORT`: The Oracle database host port.
- `SERVICE_NAME`: The Oracle database service name.
- `DATABASE_USER`: The Oracle database username.
- `DATABASE_PASSWORD`: The Oracle database password.
- `ORACLEDB_KEYSTORE`: The Oracle database certificate file that stores the TLS certificate.
- `ORACLEDB_SECRET`: The Oracle database certificate file key.
- `SECURITY_ENV`: The Security environment, usually the same or similar to the `APP_ZONE`.
- `ALLOWED_DISTRICTS`: A list of the allowed districts to be loaded from the database.
- `APP_ZONE`: The application zone. Usually the zone where is being deployed, such as dev, test and prod.
- `SELF_URI`: The application own URL. When deployed is auto generated.
- `FORESTCLIENTAPI_ADDRESS`: The Forest Client production address. Usually omited.
- `FORESTCLIENTAPI_KEY`:  The Forest Client production key. Used for authentication when accessing the API.
- `LEGACY_URL`: The legacy server URL.
- `ALLOWED_ORIGINS`: The frontend URL. When deployed is automatically set.
- `APP_VERSION`: The application version, for metrics and logging purpose.
- `LOGGING_LEVEL`: Used to change the current logging level

## Backend configuration file

Below is an example of the yml configuration for the backend and some comments on it:

```yaml
ca:
  bc:
    gov:
      nrs:
        # Usualy points to itself, useful for CORS
        self-uri: ${SELF_URI:http://localhost:8080}
        # The Forest client API reference
        forest-client-api:
          address: ${FORESTCLIENTAPI_ADDRESS:https://nr-forest-client-api-prod.api.gov.bc.ca/api}
          key: ${FORESTCLIENTAPI_KEY:placeholder-api-key}
        # The legacy service API reference
        legacy-api:
          address: ${LEGACY_URL:http://127.0.0.1:9090}
        # Frontend configuration, useful for CORS and security headers such as CSP
        frontend:
          url: ${ALLOWED_ORIGINS:http://localhost:3000}
          cors:
            headers:
              - x-requested-with
              - X-REQUESTED-WITH
              - authorization
              - Authorization
              - Content-Type
              - content-type
              - credential
              - CREDENTIAL
              - X-XSRF-TOKEN
              - access-control-allow-origin
              - Access-Control-Allow-Origin
              - DNT
              - Keep-Alive,
              - User-Agent,
              - X-Requested-With,
              - If-Modified-Since,
              - Cache-Control,
              - Content-Range,
              - Range
              - Location
              - location
              - X-B3-TraceId
              - x-b3-traceid
              - X-B3-TRACEID
              - X-B3-SpanId
              - x-b3-spanid
              - X-B3-SPANID
            methods:
              - OPTIONS
              - GET
              - POST
              - PUT
              - DELETE
            age: 5m
```

It is also advisable to set your database connection parameters in your personal file, inside the `config` folder. This way you can keep a configuration without having to worry about not pushing a secret. Here's an example for the backend, where we replace a few parameters to acomodate our local environment:

```yaml
spring:
  datasource:
    jdbcUrl: jdbc:postgresql://127.0.0.1:5432/postgres
    username: postgres
    password: default
# Kept this commented here so the dev can turn on and off SHOW SQL when needed
#  jpa:
#    show-sql: true
  security:
    oauth2:
      resourceserver:
        jwt:
          # Oauth2 Cognito URL for JWT validation
          jwk-set-uri: https://cognito-idp.ca-central-1.amazonaws.com/ca-central-1_norarealid/.well-known/jwks.json
          issuer-uri: https://cognito-idp.ca-central-1.amazonaws.com/ca-central-1_norarealid
  flyway:
    schemas: hrs
    default-schema: hrs

ca:
  bc:
    gov:
      nrs:
        # Set as local to allow local configurations, such as for CSP and CORS        
        environment: local
        forest-client-api:
          address: http://127.0.0.1:9001/api
          key: notarealkeybutclose
        legacy-api:
          address: http://localhost:9090

# Kept the logging commented here to help devs debug when needed
#logging:
#  level:
#    org:.hibernate.SQL: DEBUG
#    org.hibernate.type.descriptor.sql: TRACE
#    org.springframework.web: DEBUG
#    org.hibernate.SQL: DEBUG
#    org.hibernate.stat: DEBUG
#    org.hibernate.SQL_SLOW: INFO
#    org.hibernate.orm.jdbc.bind: TRACE
```

## Legacy configuration file

Below is an example of the yml configuration for the legacy and some comments on it:

```yaml
ca:
  bc:
    gov:
      nrs:
        # Usualy points to itself, useful for CORS
        self-uri: ${SELF_URI:http://localhost:9090}
        # The Security environment, usually the same or similar to the `APP_ZONE`.
        environment: ${SECURITY_ENV:local}
        # List of allowed districts
        districts: ${ALLOWED_DISTRICTS:DCK,DSQ,DVA,DKM,DSC,DFN,DSI,DCR,DMK,DQC,DKA,DCS,DOS,DSE,DCC,DMH,DQU,DNI,DND,DRM,DPG,DSS,DPC}
        # Oracle db certificate configuration
        oracle:
          keystore: ${ORACLEDB_KEYSTORE:jssecacerts-path}
          secret: ${ORACLEDB_SECRET:changeit}
```

It is also advisable to set your database connection parameters in your personal file, inside the `config` folder. This way you can keep a configuration without having to worry about not pushing a secret. Here's an example for the backend, where we replace a few parameters to acomodate our local environment:

```yaml
spring:
  datasource:
    url: jdbc:oracle:thin:@tcp://127.0.0.1/WASTE
    username: THE
    password: default
    hikari:
      leakDetectionThreshold: 240000
# Kept this commented here so the dev can turn on and off SHOW SQL when needed
#  jpa:
#    show-sql: true
  security:
    oauth2:
      resourceserver:
        jwt:
          # Oauth2 Cognito URL for JWT validation
          jwk-set-uri: https://cognito-idp.ca-central-1.amazonaws.com/ca-central-1_norarealid/.well-known/jwks.json
          issuer-uri: https://cognito-idp.ca-central-1.amazonaws.com/ca-central-1_norarealid

ca:
  bc:
    gov:
      nrs:
        # Set as local to allow local configurations, such as for CSP and CORS 
        environment: local

# Kept the logging commented here to help devs debug when needed
#logging:
#  level:
#    org:.hibernate.SQL: DEBUG
#    org.hibernate.type.descriptor.sql: TRACE
#    org.springframework.web: DEBUG
#    org.hibernate.SQL: DEBUG
#    org.hibernate.stat: DEBUG
#    org.hibernate.SQL_SLOW: INFO
#    org.hibernate.orm.jdbc.bind: TRACE
```

## Configuring IntelliJ Code Style

You will find a copy of the [google code style](assets/google_checks.xml) inside our `docs` folder.

On the settings screen, add the checks as the following image:

[![intellij code style](assets/intellij-code-style.png)](assets/intellij-code-style.png)

## Configuring IntelliJ Run Configuration

To set your profile on IntelliJ, just run the `application main class`(src/main/java/ca/bc/gov/app/BootApplication.java) and edit the configuration as the following image.

[![intellij run configuration](assets/intellij-run-config.png)](assets/intellij-run-config.png)

## Configuring Eclipse Code Style

You can grab a copy of the [google code style](assets/eclipse-java-google-style.xml) here in the wiki.

On the window > preferences screen, go to Java > Code Style > Formatter, import the xml file and keep **GoogleStyle** selected as the following image:

[![eclipse code style](assets/eclipse-code-style.png)](assets/eclipse-code-style.png)

## Configuring Eclipse Run Configuration

To set your profile on Eclipse, just run the `application main class` like (src/main/java/ca/bc/gov/app/BootApplication.java) and edit the configuration as the following images.

[![eclipse run configuration main](assets/eclipse-run-config1.png)](assets/eclipse-run-config1.png)

[![eclipse run configuration params](assets/eclipse-run-config2.png)](assets/eclipse-run-config2.png)

## Setting up Lombok on Eclipse

If you're running eclipse, you will need to manually install lombok in order for it to work.
The easiest way of doing that is by running any mavem command that would trigger the download of the lib, such as `mvn clean compile`.

Once it's done, navigate to your repository folder (its usually inside your user folder, called *.m2/repository*) and look the latest version of lombok (inside org/projectlombok/lombok/) and run the lombok jar, like `java -jar lombok-X.Y.Z.jar`.

[![eclipse lombok install](assets/eclipse-lombok.png)](assets/eclipse-lombok.png)

A screen will pop up, listing all the possible IDEs, select yours and install/update it. Once it's done, restart eclipse.
