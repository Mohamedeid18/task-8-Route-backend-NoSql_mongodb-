import { db } from '../../DB/connection.js'


export const insertLog = async (req, res) => {
    try {
        const { book_id, action } = req.body || {}

        if (!book_id || typeof book_id !== 'string' || book_id.trim().length === 0) {
            return res.status(400).json({ 
                ok: 0, 
                error: 'book_id is required and must be a non-empty string' 
            })
        }

        if (!action || typeof action !== 'string' || action.trim().length === 0) {
            return res.status(400).json({ 
                ok: 0, 
                error: 'action is required and must be a non-empty string' 
            })
        }

        const logData = {
            book_id: book_id.trim(),
            action: action.trim(),
            timestamp: new Date()
        }

        const logsCollection = db.collection('logs')
        const result = await logsCollection.insertOne(logData)

        return res.status(201).json({
            acknowledged: result.acknowledged,
            insertedId: result.insertedId
        })
    } catch (error) {
        console.error('insertLog error', error)
        const msg = error?.message || 'Insert failed'
        if (msg.toLowerCase().includes('validation') || msg.toLowerCase().includes('failed')) {
            return res.status(400).json({ ok: 0, error: msg })
        }
        return res.status(500).json({ ok: 0, error: 'Internal server error' })
    }
}