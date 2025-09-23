//needed imports 
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env')});



const http = require('http'),
        express = require('express'),
        session = require('express-session'),
        pgSession = requiere('connect-pg-simple')(session),
        socket = require('socket.io');

const config = requiere('../config');
const { pool } = require('../database/db');
const { requiereAuth, setUserData, requireAuth } = require('./middleware/auth');
const authRoutes = require('./routes/auth');

const myIo = require('./sockets/io'),
       routes = require('./routes/routes');
const { json } = require('stream/consumers');

const app = express(),
         server = http.server(app),
         io = socket(server);

//Middleware


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session settings
app.use(session({
    store:new pgSession({
        pool,
        tableName: 'session',
        //clean expired session
        pruneSessionInterval: 60
    }),
    secret: process.env.SESSION_SECRET || 'your_session_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        expires: false,
        rolling: true,
        maxAge: 3 * 60 * 1000
    }
}));

// Serve static files
app.use('/public', express.static(path.join(__dirname, '../front/public')));
app.use(express.static(path.join(__dirname, '..', 'fornt')));
app.use(setUserData);

//View configuration
app.set('views', path.join(__dirname, '../front/views'));
app.set('view engine', 'html');
app.engine('html', require('express-handlebars').engine({
    extname: 'html',
     defaultLayout: 'false',
    helpers: {
        json: function (context){
            return JSON.stringify(context);
        }
    }
}));

//Routes for views
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../front/views/index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../front/views/login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, '../front/views/register.html'));
});

// public routes
 app.get('/login', (req, res) => {
    if(req.session.userId){
        return res.redirect('/');
    }
    res.render('login');
 });

 app.get('/register', (req, res) => {
    if(req.session.userId){
        return res.redirect('/');
    }
    res.render('register');
 });

 // protected main router
 app.get('/', requireAuth, (req, res) => {
    res.render('index', { user: res.locals.user });
 });

 //game routes
 app.use('/game', requiereAuth, routes)

 // socket.io configuration
 myIo(io);

 // Error handling middlewere
 app.use(( err, req, res, next) => {
    console.error('Server error:',err);
    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
 });

//Port setting and sercer start
const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});