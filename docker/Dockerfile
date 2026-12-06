
FROM node:22-bookworm

WORKDIR /app

# Install package dependencies first to improve Docker layer caching.
COPY package*.json ./

RUN npm ci

# Install Playwright browsers and their Linux dependencies.
RUN npx playwright install --with-deps chromium firefox webkit

# Copy the framework source.
COPY . .

# Create output directories.
RUN mkdir -p test-results playwright-report logs

# Default execution: all configured tests.
CMD ["npm", "run", "test:all"]
