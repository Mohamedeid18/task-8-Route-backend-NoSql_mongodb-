import { Router } from "express";
import * as bookService from './book.service.js'

const route = Router()

route.post('/', bookService.insertSingleBook)

route.post('/batch', bookService.insertBatchBooks)

route.patch('/update-future', bookService.updateFutureBookYear)

route.get('/title', bookService.findBookByTitle)

route.get('/search/years', bookService.searchBooksBetweenYears)

route.get('/genre', bookService.findBooksByGenre)

route.get('/skip-limit', bookService.skipLimitBooks)

route.get('/year-integer', bookService.findBooksByYearInteger)

route.get('/exclude-genres', bookService.excludeGenres)

route.delete('/before-2000', bookService.deleteBooksBefore2000)

route.get('/agg/after-2000', bookService.aggregateBooksAfter2000)

route.get('/aggregate2', bookService.aggregateProjectAfter2000)

route.get('/agg/genres', bookService.aggregateUnwindGenres)

route.get('/agg/with-logs', bookService.aggregateLookupBooksLogs)

export default route