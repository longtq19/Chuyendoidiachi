FROM node:24-alpine
WORKDIR /app
COPY index.html server.js geo.json.gz ./
ENV NODE_ENV=production PORT=80
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s CMD wget -qO- http://127.0.0.1:80/healthz || exit 1
CMD ["node", "server.js"]
