# syntax=docker/dockerfile:1

FROM node:22-bookworm-slim AS build

ENV PNPM_HOME="/pnpm"
ENV PATH="${PNPM_HOME}:${PATH}"
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@12.21.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
ARG VITE_API_URL=
ARG VITE_USE_MOCKS=false
ARG VITE_DEFAULT_CITY_ID=1
ENV VITE_API_URL=${VITE_API_URL} \
    VITE_USE_MOCKS=${VITE_USE_MOCKS} \
    VITE_DEFAULT_CITY_ID=${VITE_DEFAULT_CITY_ID}
RUN pnpm run build

FROM nginx:1.29-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
