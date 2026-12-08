# Stage 1: Build the application
FROM node:23-slim AS builder

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./

# Copy .env also
COPY .env ./

RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Debug: List the contents of the dist directory
RUN ls -l /usr/src/app/dist

# Stage 2: Run the application
FROM node:23-slim

ENV NODE_ENV=production
USER node

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies (production only)
COPY package*.json ./
# Copy .env also
COPY .env ./

RUN npm ci --production

# Copy built files from the builder stage
COPY --from=builder /usr/src/app/dist ./dist

# Debug: List the contents of the dist directory in the final image
RUN ls -l /usr/src/app/dist


CMD [ "node", "dist/app/app.js" ]
