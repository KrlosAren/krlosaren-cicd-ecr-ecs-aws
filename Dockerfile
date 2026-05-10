FROM node:26-alpine3.22

WORKDIR /app

COPY ./app/package.json .

RUN npm install

COPY ./app /app/

EXPOSE 3000

CMD ["node", "app.js"]