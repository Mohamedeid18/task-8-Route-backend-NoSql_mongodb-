import { db } from '../connection.js'

/**
 * Task 3: Create capped collection "logs" with size 1MB
 * Capped collections automatically remove oldest documents when size limit is reached
 */
export const createCappedLogsCollection = async () => {
  try {
    const collectionName = 'logs'
    const cappedSize = 1024 * 1024 // 1MB in bytes

    const collections = await db.listCollections({ name: collectionName }).toArray()
    if (collections.length > 0) {
      console.log(`Collection '${collectionName}' already exists`)
      return db.collection(collectionName)
    }

    await db.createCollection(collectionName, {
      capped: true,
      size: cappedSize,
      max: 10000 // max number of documents (optional)
    })

    console.log(`Capped collection '${collectionName}' created with size 1MB`)
    return db.collection(collectionName)
  } catch (error) {
    console.error('Error creating capped logs collection:', error.message)
    throw error
  }
}

/**
 * Get logs collection reference
 */
export const getLogsCollection = () => {
  return db.collection('logs')
}

export default getLogsCollection()