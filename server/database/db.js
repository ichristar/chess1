const {Pool} = require('pg');

const dbConfig = {
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
};

console.log('Configuracion de DB: ', {
    user: dbConfig.user,
    host: dbConfig.host,
    database: dbConfig.database,
    port: dbConfig.port,
});

const pool = new Pool(dbConfig);

//test the  initial connectio
pool.connect((err, client, release) => {
    if(err){
        console.error('Error al conectar a PostgreSQl:',err);
        return;
    }else{
        console.log('Conexión exitosa a PostgresSQL');
        release();
    }
});

module.exports = {
    query: (text, params) => pool.query(text, params),
    pool
}