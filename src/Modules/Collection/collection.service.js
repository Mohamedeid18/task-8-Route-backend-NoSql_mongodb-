import { db } from '../../DB/connection.js'
import { createBooksCollection as createBooksColl, createTitleIndex } from '../../DB/Models/books.model.js'

export const createBooksCollection = async (req, res) => {
    try {
        await createBooksColl()
        await createTitleIndex()
        return res.status(200).json({ ok: 1 })
    } catch (error) {
        console.error('createBooksCollection error', error)
        if (error?.code === 48) {
            // NamespaceExists - collection already exists
            return res.status(200).json({ ok: 1 })
        }
        return res.status(500).json({ ok: 0, error: error?.message || 'Failed to create collection' })
    }
}

export const createAuthorsCollection = async (req, res) => {
    try {
        const { name, nationality } = req.body || {}

        if (!name || typeof name !== 'string' || name.trim().length === 0) {
            return res.status(400).json({ ok: 0, error: 'name is required and must be a non-empty string' })
        }

        const authorData = {
            name: name.trim(),
            nationality: nationality || null,
            createdAt: new Date()
        }

        const authorsCollection = db.collection('authors')
        const result = await authorsCollection.insertOne(authorData)

        return res.status(201).json({
            acknowledged: result.acknowledged,
            insertedId: result.insertedId
        })
    } catch (error) {
        console.error('createAuthorsCollection error', error)
        return res.status(500).json({ ok: 0, error: error?.message || 'Failed to insert author' })
    }
}

export const createCappedLogsCollection = async (req, res) => {
    try {
        const collectionName = 'logs'
        const cappedSize = 1024 * 1024 

        const collections = await db.listCollections({ name: collectionName }).toArray()
        if (collections.length > 0) {
            console.log(`Collection '${collectionName}' already exists`)
            return res.status(200).json({ ok: 1 })
        }

        await db.createCollection(collectionName, {
            capped: true,
            size: cappedSize,
            max: 10000 
        })

        console.log(`Capped collection '${collectionName}' created with size 1MB`)
        return res.status(201).json({ ok: 1 })
    } catch (error) {
        console.error('createCappedLogsCollection error', error)
        if (error?.code === 48) {
            return res.status(200).json({ ok: 1 })
        }
        return res.status(500).json({ ok: 0, error: error?.message || 'Failed to create capped collection' })
    }
}

export const createBooksTitleIndex = async (req, res) => {
    try {
        const booksCollection = db.collection('books')
        const indexName = await booksCollection.createIndex({ title: 1 })

        return res.status(201).json({
            indexName: indexName
        })
    } catch (error) {
        console.error('createBooksTitleIndex error', error)
        if (error?.code === 85) {
            return res.status(200).json({ indexName: 'title_1' })
        }
        return res.status(500).json({ ok: 0, error: error?.message || 'Failed to create index' })
    }
}
