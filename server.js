'use strict'

const express = require('express');
const cors = require('cors');
const dotenv = require("dotenv");


const bodyParser = require('body-parser');
const router = require('./routes');
require('./config/dbConnection');
const { server } = require("./config/config");
dotenv.config();


const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/', router);
app.use((err, req, res, next) => {
    res.render('error', { error: err })
})



const port = server.port || 4002;
app.listen(port, () => {
    console.log(`App listening at http://localhost:${port}`);
});