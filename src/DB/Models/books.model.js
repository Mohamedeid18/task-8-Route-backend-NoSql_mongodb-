import { db } from '../connection.js'

export const createBooksCollection = async () => {
  try {
    const collectionName = 'books'
    const validator = {
      $jsonSchema: {
        bsonType: 'object',
        required: ['title'],
        properties: {
          title: {
            bsonType: 'string',
            minLength: 1,
            description: 'must be a non-empty string and is required'
          },
          author: { bsonType: 'string' },
          year: { bsonType: 'int' },
          genres: { bsonType: 'array', items: { bsonType: 'string' } }
        }
      }
    }

    const collections = await db.listCollections({ name: collectionName }).toArray()
    if (collections.length > 0) {
      console.log(`Collection '${collectionName}' already exists`)
      return db.collection(collectionName)
    }

    await db.createCollection(collectionName, {
      validator,
      validationLevel: 'strict',
      validationAction: 'error'
    })

    console.log(`Collection '${collectionName}' created with validation`)
    return db.collection(collectionName)
  } catch (error) {
    console.error('Error creating books collection:', error.message)
    throw error
  }
}

export const createTitleIndex = async () => {
  try {
    const booksCollection = db.collection('books')
    const indexResult = await booksCollection.createIndex({ title: 1 })
    console.log(`Title index created: ${indexResult}`)
    return indexResult
  } catch (error) {
    console.error('Error creating title index:', error.message)
    throw error
  }
}

export const getBooksCollection = () => {
  return db.collection('books')
}

export default getBooksCollection()