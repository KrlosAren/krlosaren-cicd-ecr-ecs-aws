
const express = require('express')
const app = express()
const port = 3000

// V1 - Comentar cuando despleguemos la V2
app.get('/', (req, res) => {
  res.send('Hello Mi-APP V1')
})

// Descomentar para actualizar app desde el CI/CD
// app.get('/', (req, res) => {
//   res.send('Hello Mi-APP V2')
// })

app.listen(port, () => {
  console.log(`App on post=http://0.0.0.0:${port}`)
})