import { Router } from 'express'
import * as collectionService from './collection.service.js'

const route = Router()

route.post('/books', collectionService.createBooksCollection)

route.post('/authors', collectionService.createAuthorsCollection)

route.post('/logs/capped', collectionService.createCappedLogsCollection)

route.post('/books/index', collectionService.createBooksTitleIndex)

export default route
