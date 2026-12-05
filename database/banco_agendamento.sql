CREATE DATABASE IF NOT EXISTS agendamento_consultas
DEFAULT CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE agendamento_consultas;

CREATE TABLE Paciente (
    id_paciente INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) NOT NULL,
    data_nascimento DATE NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL,
    senha VARCHAR(255) NOT NULL,
    PRIMARY KEY (id_paciente),
    UNIQUE INDEX uq_paciente_cpf (cpf ASC),
    UNIQUE INDEX uq_paciente_email (email ASC)
) ENGINE = InnoDB;

CREATE TABLE Medico (
    id_medico INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    crm VARCHAR(20) NOT NULL,
    PRIMARY KEY (id_medico),
    UNIQUE INDEX uq_medico_crm (crm ASC)
) ENGINE = InnoDB;

CREATE TABLE HorarioDisponivel (
    id_horario INT NOT NULL AUTO_INCREMENT,
    data_consulta DATE NOT NULL,
    hora_consulta TIME NOT NULL,
    disponivel TINYINT(1) NOT NULL DEFAULT 1,
    id_medico INT NOT NULL,
    PRIMARY KEY (id_horario),
    INDEX fk_HorarioDisponivel_Medico_idx (id_medico ASC),
    CONSTRAINT fk_HorarioDisponivel_Medico
        FOREIGN KEY (id_medico)
        REFERENCES Medico (id_medico)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE TABLE Consulta (
    id_consulta INT NOT NULL AUTO_INCREMENT,
    data_agendamento DATETIME NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Agendada',
    id_paciente INT NOT NULL,
    id_horario INT NOT NULL,
    PRIMARY KEY (id_consulta),
    UNIQUE INDEX uq_consulta_horario (id_horario ASC),
    INDEX fk_Consulta_Paciente1_idx (id_paciente ASC),
    CONSTRAINT fk_Consulta_Paciente1
        FOREIGN KEY (id_paciente)
        REFERENCES Paciente (id_paciente)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_Consulta_HorarioDisponivel1
        FOREIGN KEY (id_horario)
        REFERENCES HorarioDisponivel (id_horario)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE = InnoDB;

INSERT INTO Medico (nome, crm) VALUES 
('Dr. Carlos Eduardo Mendes', 'CRM/MA 4521'),
('Dra. Mariana Silva Costa', 'CRM/MA 6890');

INSERT INTO HorarioDisponivel (data_consulta, hora_consulta, disponivel, id_medico) VALUES 
('2026-12-10', '08:00:00', 1, 1),
('2026-12-10', '09:00:00', 1, 1),
('2026-12-10', '10:30:00', 1, 1),
('2026-12-11', '14:00:00', 1, 2),
('2026-12-11', '15:00:00', 1, 2),
('2026-12-12', '08:30:00', 1, 2);
