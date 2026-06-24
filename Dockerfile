FROM node:22-alpine

WORKDIR /app

COPY App.js package.json ./
COPY src ./src

CMD ["sh", "-c", "node --check App.js && node --check src/fallDetector.js && node --check src/notifications.js && node --check src/styles.js"]
