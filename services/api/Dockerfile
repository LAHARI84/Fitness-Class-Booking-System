FROM node:20-alpine
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build || true
EXPOSE 4000
CMD ["npm","run","dev"]
