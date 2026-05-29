FROM docker.io/library/node:20.20.2-slim AS build

# Set environment variables for pnpm
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

# Enable corepack to use pnpm
RUN corepack enable && corepack prepare pnpm@9 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml ./

# Install dependencies needed for the build (including devDependencies like vite)
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --no-frozen-lockfile

COPY ./ ./

# Build the application
RUN pnpm run build


FROM docker.io/library/nginx:latest

COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80

COPY nginx.conf.template ./

CMD ["/bin/bash", "-c" , "envsubst '$BACKEND_DOMAIN $BACKEND_PORT' < ./nginx.conf.template > /etc/nginx/nginx.conf && exec nginx -g 'daemon off;'"]
