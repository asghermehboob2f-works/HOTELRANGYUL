# ==============================================================================
# Rangyul Group of Hotels - Production Container Image
# ==============================================================================
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy application files
COPY . .

# Environment configuration
ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

# Expose server port
EXPOSE 3000

# Start server
CMD ["node", "server.js"]
