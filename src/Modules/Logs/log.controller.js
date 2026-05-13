import { Router } from "express";
import * as logService from './log.service.js'
const route = Router();

route.post('/', logService.insertLog)

export default route;