import express from "express";
import cors from "cors";
import crypto from "crypto";
import pool from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

// Rota 1: Cadastrar novo paciente (Funcionalidade 1)
app.post("/api/pacientes", async (req, res) => {
    const { nome, cpf, data_nascimento, telefone, email, senha } = req.body;

    if (!nome || !cpf || !data_nascimento || !telefone || !email || !senha) {
        return res
            .status(400)
            .json({ erro: "Preencha todos os campos obrigatórios." });
    }

    try {
        const senhaHash = crypto
            .createHash("sha256")
            .update(senha)
            .digest("hex");

        const [result] = await pool.execute(
            `INSERT INTO Paciente (nome, cpf, data_nascimento, telefone, email, senha)
       VALUES (?, ?, ?, ?, ?, ?)`,
            [nome, cpf, data_nascimento, telefone, email, senhaHash],
        );

        res.status(201).json({
            mensagem: "Paciente cadastrado com sucesso!",
            id_paciente: result.insertId,
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res
                .status(409)
                .json({ erro: "CPF ou e-mail já cadastrado no sistema." });
        }
        res.status(500).json({
            erro: "Erro ao cadastrar paciente.",
            detalhes: error.message,
        });
    }
});

// Rota 2: Listar pacientes cadastrados
app.get("/api/pacientes", async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT id_paciente, nome, cpf FROM Paciente ORDER BY nome",
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ erro: "Erro ao buscar pacientes." });
    }
});

// Rota 3: Listar médicos clínicos gerais
app.get("/api/medicos", async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT id_medico, nome, crm FROM Medico ORDER BY nome",
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ erro: "Erro ao buscar médicos." });
    }
});

// Rota 4: Listar horários disponíveis de um médico específico
app.get("/api/horarios/:id_medico", async (req, res) => {
    const { id_medico } = req.params;
    try {
        const [rows] = await pool.execute(
            `SELECT id_horario, data_consulta, hora_consulta
       FROM HorarioDisponivel
       WHERE id_medico = ? AND disponivel = 1
       ORDER BY data_consulta ASC, hora_consulta ASC`,
            [id_medico],
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ erro: "Erro ao buscar horários disponíveis." });
    }
});

// Rota 5: Registrar novo agendamento e bloquear horário (Funcionalidade 2)
app.post("/api/agendamentos", async (req, res) => {
    const { id_paciente, id_horario } = req.body;

    if (!id_paciente || !id_horario) {
        return res
            .status(400)
            .json({ erro: "Selecione o paciente e o horário desejado." });
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const [horarios] = await connection.execute(
            "SELECT disponivel FROM HorarioDisponivel WHERE id_horario = ? FOR UPDATE",
            [id_horario],
        );

        if (horarios.length === 0 || horarios[0].disponivel === 0) {
            await connection.rollback();
            return res
                .status(400)
                .json({ erro: "Este horário já foi ocupado." });
        }

        const [consultaResult] = await connection.execute(
            `INSERT INTO Consulta (data_agendamento, status, id_paciente, id_horario)
       VALUES (NOW(), 'Agendada', ?, ?)`,
            [id_paciente, id_horario],
        );

        await connection.execute(
            "UPDATE HorarioDisponivel SET disponivel = 0 WHERE id_horario = ?",
            [id_horario],
        );

        await connection.commit();
        res.status(201).json({
            mensagem: "Consulta agendada com sucesso!",
            id_consulta: consultaResult.insertId,
        });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({
            erro: "Erro ao realizar agendamento.",
            detalhes: error.message,
        });
    } finally {
        connection.release();
    }
});

app.listen(3001, () => {
    console.log("Servidor rodando em http://localhost:3001");
});
