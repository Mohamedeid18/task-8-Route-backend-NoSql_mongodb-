import express from 'express'
import { bootstrap } from './src/app.controller.js'
const app = express()
const port = process.env.PORT || 3000

await bootstrap(app, express)
app.get('/', (req, res) => res.json({ message: 'Hello World!' }))
app.listen(port, () => console.log(`run server on http://127.0.0.1:${port}`))