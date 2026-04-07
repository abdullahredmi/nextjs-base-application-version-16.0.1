# FROM node:20-alpine

# # Set working directory
# WORKDIR /app

# # # Define build arguments
# ARG NEXT_PUBLIC_API_BASE_URL
# ARG NEXT_PRIVATE_ENABLE_CACHING
# ARG STRAPI_WEBHOOK_SECRET

# # Set environment variables
# ENV NODE_ENV=production
# ENV NEXT_TELEMETRY_DISABLED=1
# ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL
# ENV NEXT_PRIVATE_ENABLE_CACHING=$NEXT_PRIVATE_ENABLE_CACHING
# ENV STRAPI_WEBHOOK_SECRET=$STRAPI_WEBHOOK_SECRET

# # Install dependencies
# COPY package*.json ./
# RUN npm ci --no-audit --no-fund

# # Copy application files
# COPY . .
# ENV NODE_OPTIONS="--max_old_space_size=4096"
# RUN echo "Building with API URL: $NEXT_PUBLIC_API_BASE_URL"
# # Build the application
# RUN npm run build

# # Expose the application port
# EXPOSE 3000

# # Start the application
# CMD ["npm", "run", "start"]


FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files and install
COPY package*.json ./
RUN npm install --force --no-audit --no-fund

# Copy env files (IMPORTANT)
COPY .env.production ./
# If local build:
# COPY .env.local ./

# Set environment variables
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS="--max_old_space_size=4096"
# Copy full project
COPY . .
RUN echo "Building with API URL: $NEXT_PUBLIC_API_BASE_URL"
# Build the application
RUN npm run build

# Expose the application port
EXPOSE 3000

# Start the application
CMD ["npm", "run", "start"]
