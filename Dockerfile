# Reproducible build and test environment: docker build -t relativity-rider .
# Base image updates are picked up by Dependabot (docker).
FROM debian:13-slim

# The version is Debian 13's (hadolint DL3008); a new Debian release in FROM needs its version here.
RUN apt-get update && apt-get install -y --no-install-recommends build-essential=12.12 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /src
COPY . .
RUN make test && make plots

CMD ["./relativity-rider"]
