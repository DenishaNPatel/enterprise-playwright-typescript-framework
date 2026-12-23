# Security Engineering and DevSecOps

## Overview

The Enterprise Playwright TypeScript Automation Framework integrates security validation into its CI/CD workflows.

The security strategy combines dependency vulnerability scanning, software composition review, static application security testing, container image scanning, Software Bill of Materials (SBOM) generation and protected release workflows.

The objective is to identify security risks early, improve dependency visibility and ensure that container publishing follows controlled validation processes.

## Security Architecture

The framework implements the following security controls:

| Security Control                    | Tool / Implementation     | Purpose                                                   |
| ----------------------------------- | ------------------------- | --------------------------------------------------------- |
| Dependency vulnerability scanning   | npm audit                 | Identify vulnerable npm dependencies                      |
| Pull request dependency review      | GitHub Dependency Review  | Review newly introduced dependency risks                  |
| Static application security testing | GitHub CodeQL             | Analyze JavaScript, TypeScript and GitHub Actions         |
| Container vulnerability scanning    | Trivy                     | Identify OS and application dependency vulnerabilities    |
| Software Bill of Materials          | Trivy / CycloneDX         | Generate a machine-readable inventory of image components |
| Secret management                   | GitHub Actions Secrets    | Protect CI/CD credentials                                 |
| Branch protection                   | GitHub Rulesets           | Enforce required checks before merging                    |
| Container publishing                | GitHub Container Registry | Publish validated Docker images                           |

## 1. Dependency Security Scanning

### npm audit

The dependency security workflow runs:

```bash
npm ci
npm audit --audit-level=high
```

The audit evaluates installed dependencies against known vulnerability advisories.

The configured severity threshold is `high`.

The workflow fails when vulnerabilities meet or exceed the configured threshold.

### Pull Request Dependency Review

GitHub Dependency Review evaluates dependency changes introduced through pull requests.

Configured policy:

- Fail on high-severity dependency vulnerabilities.
- Publish a dependency review summary in the pull request.
- Review dependency changes before merging.

### Workflow

`.github/workflows/dependency-security.yml`

## 2. Static Application Security Testing

### GitHub CodeQL

CodeQL performs static analysis of the repository.

The configured analysis matrix includes:

- JavaScript and TypeScript
- GitHub Actions

The workflow uses the `security-extended` query suite.

Analysis runs on:

- Pushes to `main` and `develop`
- Pull requests targeting `main` and `develop`
- Scheduled weekly execution
- Manual workflow dispatch

### Workflow

`.github/workflows/codeql-analysis.yml`

CodeQL results are uploaded to GitHub code scanning.

## 3. Docker Image Vulnerability Scanning

### Trivy

Trivy scans the published Docker image for vulnerabilities.

The configured scan includes:

- Operating system packages
- Application dependencies
- Vulnerability detection
- Secret scanning

The configured reporting policy uses:

- HIGH severity
- CRITICAL severity
- SARIF output

The scan is configured to return a non-zero exit code when findings meet the configured severity threshold.

### Reporting

The workflow generates:

- SARIF security report
- GitHub code scanning upload
- Downloadable workflow artifact
- GitHub Actions job summary

### Workflow

`.github/workflows/docker-security-scan.yml`

### Current validation status

The workflow successfully generated a SARIF report, but the Trivy scan job returned a failure under the configured severity policy.

The findings must be reviewed and remediated or formally assessed before this control can be considered passing.

A generated report does not indicate that an image is vulnerability-free.

**Release-gate limitation:** The current Trivy workflow scans the image after publishing. It is not yet a pre-publication image security gate.

## 4. Software Bill of Materials

### CycloneDX SBOM

The framework generates a Software Bill of Materials for the published Docker image.

The SBOM provides an inventory of software components included in the image.

The generated format is:

`CycloneDX JSON`

The workflow validates:

- SBOM file existence
- Non-empty output
- Valid JSON structure
- CycloneDX BOM format

The generated SBOM is uploaded as a GitHub Actions artifact.

### Artifact

`docker-sbom-cyclonedx`

### Workflow

`.github/workflows/docker-sbom.yml`

The SBOM artifact is retained for 90 days.

## 5. CI/CD Security Gates

Security and quality checks are integrated into the repository's GitHub Actions workflows.

### Quality validation

The framework quality workflow validates:

- Framework health
- TypeScript compilation
- ESLint
- Prettier formatting
- Framework quality self-tests

### Security validation

The dependency security workflow validates npm dependencies and pull request dependency changes.

CodeQL performs static analysis.

Trivy performs container vulnerability scanning.

### Branch protection

The `main` branch uses GitHub branch protection rules or rulesets.

Required controls include:

- Pull request-based changes
- Required status checks
- Successful checks before merging
- Up-to-date branches before merging
- Restrictions on force pushes
- Restrictions on branch deletion

Required checks include the configured framework quality, dependency security, CodeQL and regression workflows.

The actual required check names are maintained in the repository's branch ruleset.

## 6. Docker Image Publishing

Docker images are published to GitHub Container Registry.

The publishing workflow:

1. Waits for successful Enterprise Playwright Automation on `main`.
2. Checks out the validated commit.
3. Builds and tests the Docker image through the reusable Docker validation workflow.
4. Publishes the image only after Docker validation succeeds.
5. Publishes semantic version and commit SHA tags.

### Image tags

- `latest`
- Semantic version
- Major and minor version
- Major version
- Commit SHA

### Registry

GitHub Container Registry (GHCR)

### Workflow

`.github/workflows/docker-publish.yml`

The current release sequence performs container vulnerability scanning and SBOM generation after publishing.

## 7. Secret and Configuration Management

The framework follows externalized configuration and secret management practices.

### Local development

- Use `.env` for local environment configuration.
- Maintain `.env.example` as a configuration reference.
- Never commit real credentials or tokens.
- Keep database files and generated test artifacts outside version control.

### GitHub Actions

Sensitive CI/CD values are stored using GitHub Actions Secrets.

Examples include:

- `TEST_USERNAME`
- `TEST_PASSWORD`
- `API_TOKEN`

Environment-specific URLs are supplied through GitHub Actions Variables.

### Production safeguards

- Production execution is explicitly controlled.
- Production test execution is restricted.
- API write operations are guarded.
- Destructive database seed operations are restricted.
- GitHub Environment approvals are used where configured.

## 8. Security Validation Commands

Run dependency security validation locally:

```bash
npm audit --audit-level=high
```

Run framework quality validation:

```bash
npm run quality:gate
```

Run TypeScript validation:

```bash
npm run typecheck
```

Run lint validation:

```bash
npm run lint
```

Run formatting validation:

```bash
npm run format:check
```

Install dependencies reproducibly:

```bash
npm ci
```

Container vulnerability scanning and SBOM generation are currently executed through their respective GitHub Actions workflows.

## 9. Security Reporting and Remediation

Security findings should be reviewed according to severity, exploitability and application impact.

Recommended remediation process:

1. Identify the affected package or image component.
2. Review the vulnerability advisory.
3. Determine whether the affected component is used by the framework.
4. Upgrade to a supported patched version where available.
5. Validate dependency compatibility.
6. Run the relevant automated regression tests.
7. Re-run the security scan.
8. Document accepted risks and remediation decisions.

Do not suppress vulnerability findings solely to obtain a successful workflow.

## 10. Security Engineering Principles

The framework follows these principles:

- Shift-left security validation.
- Automated dependency scanning.
- Static application security analysis.
- Container image vulnerability visibility.
- Software component inventory through SBOM.
- Externalized secret management.
- Protected release branches.
- Controlled container publishing.
- Sanitized public reporting.
- Continuous security monitoring.

## Security Workflow Inventory

| Workflow                   | Responsibility                      |
| -------------------------- | ----------------------------------- |
| `dependency-security.yml`  | npm audit and dependency review     |
| `codeql-analysis.yml`      | Static application security testing |
| `docker-security-scan.yml` | Docker image vulnerability scanning |
| `docker-sbom.yml`          | CycloneDX SBOM generation           |
| `framework-quality.yml`    | Framework quality validation        |
| `playwright-tests.yml`     | Automated regression testing        |
| `docker-tests.yml`         | Docker build and test validation    |
| `docker-publish.yml`       | Validated Docker image publishing   |

## Stage 11 – DevSecOps Status

| Substage | Description                                 | Status      |
| -------- | ------------------------------------------- | ----------- |
| 11.1     | Dependency security scanning                | Completed   |
| 11.2     | CodeQL static analysis                      | Completed   |
| 11.3     | Docker image vulnerability scanning         | Completed   |
| 11.4     | Docker SBOM generation                      | Completed   |
| 11.5     | CI/CD quality and security gates            | Completed   |
| 11.6     | Security documentation and final validation | In progress |

The Trivy scan remains an outstanding remediation item until its findings have been reviewed and the agreed scan policy passes.
