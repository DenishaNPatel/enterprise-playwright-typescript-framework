# Docker Integration

## Overview

The framework supports containerized Playwright execution using Docker and Docker Compose.

Docker images are published to GitHub Container Registry (GHCR).

## Docker Architecture

- Dockerfile: Defines the framework execution environment.
- .dockerignore: Excludes unnecessary files and sensitive information.
- docker-compose.yml: Supports local container execution.
- docker-tests.yml: Executes container tests in GitHub Actions.
- docker-publish.yml: Publishes versioned Docker images.
- docker-image-validation.yml: Validates published images.

## Local Execution

Build the image:

```bash
docker build -f docker/Dockerfile -t enterprise-playwright-framework:local .
```

Run the complete test suite:

```bash
docker run --rm enterprise-playwright-framework:local
```

Run with Docker Compose:

```bash
docker compose up --build
```

## Published Docker Images

Registry:

```text
ghcr.io/<github-owner>/enterprise-playwright-typescript-framework
```

Available tags:

| Tag          | Purpose                      |
| ------------ | ---------------------------- |
| latest       | Latest successful main build |
| 1.0.0        | Exact semantic version       |
| 1.0          | Latest compatible patch      |
| 1            | Latest compatible major      |
| sha-<commit> | Immutable commit reference   |

## Pull an Image

```bash
docker pull ghcr.io/<github-owner>/enterprise-playwright-typescript-framework:latest
```

## Run a Published Image

```bash
docker run --rm \
  ghcr.io/<github-owner>/enterprise-playwright-typescript-framework:latest
```

## Release Process

1. Update the package version in package.json.
2. Validate TypeScript, linting, and tests.
3. Push the changes to main.
4. Enterprise Playwright Automation executes.
5. Docker publishing runs only after successful automation.
6. Docker image receives semantic version, latest, and SHA tags.
7. Docker Image Validation verifies the published image.

## Security

- GitHub Actions uses GITHUB_TOKEN for GHCR authentication.
- Production test execution remains protected by framework configuration.
- Secrets are supplied through GitHub Actions secrets.
- Detailed execution artifacts are not included in public dashboard outputs.
- Docker build context excludes sensitive files through .dockerignore.

## Validation

The published image is independently tested for:

- Successful registry pull.
- Image metadata.
- Node.js installation.
- Playwright installation.
- Container-based automation execution.
