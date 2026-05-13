import dotenv from "./config/envConfig.js"
import { connectDB } from "./DB/connection.js"
import { booksRouter, collectionsRouter, logsRouter } from './Modules/index.js'

export const bootstrap = async (app, express) => {
    app.use(express.json())


    await connectDB();
    // Mount module routers
    app.use('/api/v1/collection', collectionsRouter)
    app.use('/api/v1/books', booksRouter)
    app.use('/api/v1/logs', logsRouter)

    // Basic 404 handler
    app.all('/*dummy', (req, res) => {
        res.status(404).json({ message: 'Not Found handler' })
    })
}