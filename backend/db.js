import mysql from "mysql2/promise";

const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "Root@1234",
    database: "agendamento_consultas",
    dateStrings: true,
    waitForConnections: true,
    connectionLimit: 10,
});

export default pool;
