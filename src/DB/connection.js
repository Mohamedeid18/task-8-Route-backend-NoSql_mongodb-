import mongodb from 'mongodb'

  const client = new mongodb.MongoClient(process.env.MONGODB_URI)

export const db = client.db(process.env.DB_NAME)

export const connectDB = async () => {
  try {
    await client.connect()
    console.log('Database connected successfully')
  } catch (error) {
    console.error('Error connecting to database:', error.message)
  }
}
