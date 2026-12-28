# Build stage: Create React App (react-scripts 3 / webpack 4) needs the
# OpenSSL legacy provider on modern Node; the npm scripts set it via
# cross-env, so no extra flags are needed here.
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# CRA inlines REACT_APP_* variables into the bundle at build time. The
# browser runs on the host, so the default points at the API port
# published by docker compose. Override with --build-arg if the API is
# reachable at a different address from the browser.
ARG REACT_APP_API_URL=http://localhost:3333
ENV REACT_APP_API_URL=$REACT_APP_API_URL
RUN npm run build

# Runtime stage: static files only, no Node.
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
