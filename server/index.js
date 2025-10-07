import express from "express";
import dotenv from 'dotenv';
import cors from 'cors';
import Connection from './database/db.js'
import Router from './routes/route.js'
import bodyParser from 'body-parser';

dotenv.config();
const app  = express();

app.use(express.json()); // <-- parse json bodies
app.use(cors());        // <-- allow cross origin requests from the client
// app.use(bodyParser.json({extended: true}))
app.use(bodyParser.urlencoded({extended: true}))
app.use('/', Router)

const PORT = 8000;

Connection(); // ensure DB connects before/while server runs

app.listen(PORT, ()=> console.log(`Server is running successfully on http://localhost:${PORT}`));