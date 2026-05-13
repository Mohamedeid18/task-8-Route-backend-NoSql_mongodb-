 import {db} from '../connection.js'

const authorsCollection = db.collection('authors');

export default authorsCollection;