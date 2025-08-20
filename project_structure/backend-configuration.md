# Backend Configuration

The backend is configured to work either on IntelliJ IDEA or Eclipse.

## Setup local development

    For a better developer experience, use IntelliJ IDEA and configure google style as the default style.

In order to run the application, you will need an instance of postgres running, it can be local,
can be docker or even a remote server. Just make sure you have access to the server.

Each developer can have its own set of parameters for testing and development. For this, create a file inside the
config folder (`config`) with the name **application-dev-< YOUR NAME >.yml** or
**application-dev-< YOUR NAME >.properties** and replace the **< YOUR NAME >** with your username,
machine name or something unique that identifies you, for example **application-dev-jsmith.yml**.

We recommend **yml** files as they tend to be less repetitive, but it's up to you which file to use.

Also, make sure to run the application using your profile, if it's through command line, remember to pass a
**--spring.profiles.active=dev-jsmith** argument, or if using IntelliJ, create a run configuration (more on that later).

## Configuring your yml/properties file

When creating your own configuration file, you can overwrite any of the entries contained on the main
[configuration file](src/main/resources/application.yml) as you wish, but the most optimal way of using it is by
setting just the parameters inside the `ca.bc.gov.nrs` context, as the rest of the parameters are already defined.

Some parameters also have a link to an environment variable, that's usually used to replace
its value during deployment.

Below is an example of the yml configuration for the backend and some comments on it:

```yaml
ca:
  bc:
    gov:
      nrs:
        # Application own url. For CORS
        self-uri: ${SELF_URI:http://localhost:8080}
        # The Forest client API
        forest-client-api:
          address: ${FORESTCLIENTAPI_ADDRESS:https://nr-forest-client-api-prod.api.gov.bc.ca/api}
          key: ${FORESTCLIENTAPI_KEY:placeholder-api-key}
        # The legacy API
        legacy-api:
          address: ${LEGACY_URL:http://127.0.0.1:9090}
        #Frontend parameters used to configure CORS
        frontend:
          #The Frontend URL
          url: ${FRONTEND_URL:*}
          #all cors parameters
          cors:
            #Authorized CORS headers
            headers:
              - x-requested-with
              - authorization
              - Content-Type
              - Authorization
              - credential
              - X-XSRF-TOKEN
              - access-control-allow-origin
            #Authorized CORS methods
            methods:
              - OPTIONS
              - GET
              - POST
              - PUT
              - DELETE
            #Cors token duration
            age: 5m
```

It is also advisable to set your database connection parameters in your personal file, inside the `docs` folder. This way you can keep a configuration without having to worry about not pushing a secret. Example:

```yaml
spring:
  datasource:
    jdbcUrl: jdbc:postgresql://127.0.0.1:5432/postgres
    username: postgres
    password: default
    hikari:
      leakDetectionThreshold: 240000
#  jpa:
#    show-sql: true

  security:
    oauth2:
      resourceserver:
        jwt:
          jwk-set-uri: https://cognito-idp.ca-central-1.amazonaws.com/ca-central-1_<id>/.well-known/jwks.json
          issuer-uri: https://cognito-idp.ca-central-1.amazonaws.com/ca-central-1_<id>
  flyway:
    schemas: hrs
    default-schema: hrs

ca:
  bc:
    gov:
      nrs:        
        environment: local
        forest-client-api:
          address: http://localhost:3001/api
          key: key
        legacy-api:
          address: http://localhost:9090
```

## Configuring IntelliJ Code Style

You will find a copy of the [google code style](../assets/google_checks.xml) inside our `docs` folder.

On the settings screen, add the checks as the following image:

[![intellij code style](../assets/intellij-code-style.png)](../assets/intellij-code-style.png)

## Configuring IntelliJ Run Configuration

To set your profile on IntelliJ, just run the
[application main class](src/main/java/ca/bc/gov/app/BootApplication.java)
and edit the configuration as the following image.

[![intellij run configuration](../assets/intellij-run-config.png)](../assets/intellij-run-config.png)

## Configuring Eclipse Code Style

You will find a copy of the [google code style](../assets/eclipse-java-google-style.xml) inside our [docs](docs) folder.

On the window > preferences screen, go to Java > Code Style > Formatter,
import the xml file and keep **GoogleStyle** selected as the following image:

[![eclipse code style](../assets/eclipse-code-style.png)](../assets/eclipse-code-style.png)

## Configuring Eclipse Run Configuration

To set your profile on Eclipse, just run the
[application main class](src/main/java/ca/bc/gov/app/BootApplication.java)
and edit the configuration as the following images.

[![eclipse run configuration main](../assets/eclipse-run-config1.png)](../assets/eclipse-run-config1.png)

[![eclipse run configuration params](../assets/eclipse-run-config2.png)](../assets/eclipse-run-config2.png)

## Setting up Lombok on Eclipse

If you're running eclipse, you will need to manually install lombok in order for it to work.
The easiest way of doing that is by running any mavem command that would trigger the download of the lib, such as
`mvn clean compile`.

Once it's done, navigate to your repository folder (its usually inside your user folder, called *.m2/repository*)
and look the latest version of lombok (inside org/projectlombok/lombok/) and run the lombok jar,
like `java -jar lombok-X.Y.Z.jar`.

[![eclipse lombok install](../assets/eclipse-lombok.png)](../assets/eclipse-lombok.png)

A screen will pop up, listing all the possible IDEs, select yours and install/update it. Once it's done,
restart eclipse.
