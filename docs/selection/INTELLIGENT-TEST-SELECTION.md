# Intelligent Test Selection

## Overview

The framework supports change-aware Playwright test selection.

The selector uses:

- Git change detection.
- Explicit source-to-test impact mappings.
- Historical execution results.
- Safe full-regression fallback.

## Preview

```bash
npm run selection:preview -- --base origin/main --head HEAD
```
