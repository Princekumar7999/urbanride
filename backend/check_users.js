
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/urbanride';

mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log('Connected to DB');
        const users = await User.find({});
        console.log('Users found:', users.length);
        console.log(users);
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
