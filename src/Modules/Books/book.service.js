import { getBooksCollection } from '../../DB/Models/books.model.js'
import { getLogsCollection } from '../../DB/Models/logs.model.js'

export const getAllBooks = async (req, res) => {
  try {
    const booksCollection = getBooksCollection()
    const docs = await booksCollection.find({}).toArray()
    return res.status(200).json({ ok: 1, data: docs })
  } catch (error) {
    console.error('getAllBooks error', error)
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const insertSingleBook = async (req, res) => {
  try {
    const { title, author, year, genres } = req.body || {}

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({ ok: 0, error: 'title is required and must be a non-empty string' })
    }

    const bookData = {
      title: title.trim(),
      author: author || null,
      year: year ? parseInt(year, 10) : null,
      genres: Array.isArray(genres) ? genres : [],
      createdAt: new Date()
    }

    const booksCollection = getBooksCollection()
    const result = await booksCollection.insertOne(bookData)

    return res.status(201).json({
      acknowledged: result.acknowledged,
      insertedId: result.insertedId
    })
  } catch (error) {
    console.error('insertSingleBook error', error)
    const msg = error?.message || 'Insert failed'
    if (msg.toLowerCase().includes('validation') || msg.toLowerCase().includes('failed')) {
      return res.status(400).json({ ok: 0, error: msg })
    }
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const insertBatchBooks = async (req, res) => {
  try {
    const books = req.body || []

    if (!Array.isArray(books) || books.length === 0) {
      return res.status(400).json({ ok: 0, error: 'books must be a non-empty array' })
    }

    const validatedBooks = books.map((book, index) => {
      if (!book.title || typeof book.title !== 'string' || book.title.trim().length === 0) {
        throw new Error(`Book at index ${index}: title is required and must be a non-empty string`)
      }
      return {
        title: book.title.trim(),
        author: book.author || null,
        year: book.year ? parseInt(book.year, 10) : null,
        genres: Array.isArray(book.genres) ? book.genres : [],
        createdAt: new Date()
      }
    })

    const booksCollection = getBooksCollection()
    const result = await booksCollection.insertMany(validatedBooks)

    return res.status(201).json({
      ok: 1,
      message: `${result.insertedCount} books inserted successfully`,
      insertedCount: result.insertedCount,
      insertedIds: result.insertedIds
    })
  } catch (error) {
    console.error('insertBatchBooks error', error)
    const msg = error?.message || 'Batch insert failed'
    if (msg.toLowerCase().includes('validation') || msg.toLowerCase().includes('required')) {
      return res.status(400).json({ ok: 0, error: msg })
    }
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const updateFutureBookYear = async (req, res) => {
  try {
    const booksCollection = getBooksCollection()

    const result = await booksCollection.updateOne(
      { title: 'Future' },
      { $set: { year: 2022, updatedAt: new Date() } }
    )

    if (result.matchedCount === 0) {
      return res.status(404).json({ ok: 0, error: 'Book "Future" not found' })
    }

    return res.status(200).json({
      ok: 1,
      message: 'Book "Future" year updated to 2022',
      modifiedCount: result.modifiedCount
    })
  } catch (error) {
    console.error('updateFutureBookYear error', error)
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const findBookByTitle = async (req, res) => {
  try {
    const { title } = req.query || {}

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({ ok: 0, error: 'title query parameter is required' })
    }

    const booksCollection = getBooksCollection()
    const book = await booksCollection.findOne({ title: title.trim() })

    if (!book) {
      return res.status(404).json({ ok: 0, error: `Book with title "${title}" not found` })
    }

    return res.status(200).json({
      ok: 1,
      data: book
    })
  } catch (error) {
    console.error('findBookByTitle error', error)
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const searchBooksBetweenYears = async (req, res) => {
  try {
    const minYear = req.query.minYear ? parseInt(req.query.minYear, 10) : 1990
    const maxYear = req.query.maxYear ? parseInt(req.query.maxYear, 10) : 2010

    const booksCollection = getBooksCollection()
    const books = await booksCollection
      .find({
        year: { $gte: minYear, $lte: maxYear }
      })
      .sort({ year: 1 })
      .toArray()

    return res.status(200).json({
      ok: 1,
      query: { minYear, maxYear },
      count: books.length,
      data: books
    })
  } catch (error) {
    console.error('searchBooksBetweenYears error', error)
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const findBooksByGenre = async (req, res) => {
  try {
    const { genre } = req.query || {}

    if (!genre || typeof genre !== 'string' || genre.trim().length === 0) {
      return res.status(400).json({ ok: 0, error: 'genre query parameter is required' })
    }

    const booksCollection = getBooksCollection()
    const books = await booksCollection
      .find({ genres: genre.trim() })
      .toArray()

    return res.status(200).json({
      ok: 1,
      genre: genre.trim(),
      count: books.length,
      data: books
    })
  } catch (error) {
    console.error('findBooksByGenre error', error)
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const skipLimitBooks = async (req, res) => {
  try {
    const booksCollection = getBooksCollection()
    const books = await booksCollection
      .find({})
      .sort({ year: -1 })
      .skip(2)
      .limit(3)
      .toArray()

    return res.status(200).json({
      ok: 1,
      message: 'Books: skip 2, limit 3, sorted by year descending',
      count: books.length,
      data: books
    })
  } catch (error) {
    console.error('skipLimitBooks error', error)
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const findBooksByYearInteger = async (req, res) => {
  try {
    const booksCollection = getBooksCollection()

    const books = await booksCollection
      .find({
        year: { $type: 'int' }
      })
      .toArray()

    return res.status(200).json({
      ok: 1,
      count: books.length,
      data: books
    })
  } catch (error) {
    console.error('findBooksByYearInteger error', error)
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const excludeGenres = async (req, res) => {
  try {
    const booksCollection = getBooksCollection()

    const books = await booksCollection
      .find({
        genres: { $nin: ['Horror', 'Science Fiction'] }
      })
      .toArray()

    return res.status(200).json({
      ok: 1,
      message: 'Books excluding Horror or Science Fiction genres',
      count: books.length,
      data: books
    })
  } catch (error) {
    console.error('excludeGenres error', error)
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const deleteBooksBefore2000 = async (req, res) => {
  try {
    const booksCollection = getBooksCollection()

    const result = await booksCollection.deleteMany({
      year: { $lt: 2000 }
    })

    return res.status(200).json({
      ok: 1,
      message: `Deleted ${result.deletedCount} books published before 2000`,
      deletedCount: result.deletedCount
    })
  } catch (error) {
    console.error('deleteBooksBefore2000 error', error)
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const aggregateBooksAfter2000 = async (req, res) => {
  try {
    const booksCollection = getBooksCollection()

    const pipeline = [
      {
        $match: {
          year: { $gt: 2000 }
        }
      },
      {
        $sort: { year: -1 }
      },
      {
        $project: {
          title: 1,
          author: 1,
          year: 1,
          genres: 1
        }
      }
    ]

    const results = await booksCollection.aggregate(pipeline).toArray()

    return res.status(200).json({
      ok: 1,
      message: 'Books published after 2000 (sorted descending)',
      count: results.length,
      data: results
    })
  } catch (error) {
    console.error('aggregateBooksAfter2000 error', error)
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const aggregateProjectAfter2000 = async (req, res) => {
  try {
    const booksCollection = getBooksCollection()

    const pipeline = [
      {
        $match: {
          year: { $gt: 2000 }
        }
      },
      {
        $project: {
          _id: 0,
          title: 1,
          author: 1,
          year: 1
        }
      }
    ]

    const results = await booksCollection.aggregate(pipeline).toArray()

    return res.status(200).json({
      ok: 1,
      message: 'Books published after 2000 (title, author, year only)',
      count: results.length,
      data: results
    })
  } catch (error) {
    console.error('aggregateProjectAfter2000 error', error)
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const aggregateUnwindGenres = async (req, res) => {
  try {
    const booksCollection = getBooksCollection()

    const pipeline = [
      {
        $unwind: {
          path: '$genres',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $group: {
          _id: '$genres',
          count: { $sum: 1 },
          books: { $push: '$title' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]

    const results = await booksCollection.aggregate(pipeline).toArray()

    return res.status(200).json({
      ok: 1,
      message: 'Books grouped by genres',
      count: results.length,
      data: results
    })
  } catch (error) {
    console.error('aggregateUnwindGenres error', error)
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}

export const aggregateLookupBooksLogs = async (req, res) => {
  try {
    const booksCollection = getBooksCollection()

    const pipeline = [
      {
        $lookup: {
          from: 'logs',
          localField: '_id',
          foreignField: 'bookId',
          as: 'activityLogs'
        }
      },
      {
        $project: {
          title: 1,
          author: 1,
          year: 1,
          genres: 1,
          logsCount: { $size: '$activityLogs' },
          activityLogs: 1
        }
      },
      {
        $sort: { year: 1 }
      }
    ]

    const results = await booksCollection.aggregate(pipeline).toArray()

    return res.status(200).json({
      ok: 1,
      message: 'Books with their activity logs',
      count: results.length,
      data: results
    })
  } catch (error) {
    console.error('aggregateLookupBooksLogs error', error)
    return res.status(500).json({ ok: 0, error: 'Internal server error' })
  }
}
