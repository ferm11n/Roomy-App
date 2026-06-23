FROM node:22-alpine

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install

COPY . .

RUN npx prisma generate

RUN npm run build

EXPOSE 3000

ENV DATABASE_URL=postgresql://roomy_user:roomy_password@db:5432/roomy?schema=public

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/src/main"]
