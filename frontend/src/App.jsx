import { useState, useEffect } from "react";

const API_URL = "http://localhost:3001/api";

export default function App() {
    const [abaAtiva, setAbaAtiva] = useState("cadastro");

    // Estados da Tela 1: Cadastro de Paciente
    const [formPaciente, setFormPaciente] = useState({
        nome: "",
        cpf: "",
        data_nascimento: "",
        telefone: "",
        email: "",
        senha: "",
    });
    const [feedbackCadastro, setFeedbackCadastro] = useState(null);

    // Estados da Tela 2: Novo Agendamento
    const [pacientes, setPacientes] = useState([]);
    const [medicos, setMedicos] = useState([]);
    const [horarios, setHorarios] = useState([]);
    const [pacienteSelecionado, setPacienteSelecionado] = useState("");
    const [medicoSelecionado, setMedicoSelecionado] = useState("");
    const [horarioSelecionado, setHorarioSelecionado] = useState("");
    const [feedbackAgendamento, setFeedbackAgendamento] = useState(null);

    // Carrega pacientes e médicos ao abrir a aba de agendamento
    const carregarDadosAgendamento = async () => {
        try {
            const [resPac, resMed] = await Promise.all([
                fetch(`${API_URL}/pacientes`),
                fetch(`${API_URL}/medicos`),
            ]);
            setPacientes(await resPac.json());
            setMedicos(await resMed.json());
        } catch {
            setFeedbackAgendamento({
                tipo: "erro",
                texto: "Não foi possível conectar ao servidor.",
            });
        }
    };

    useEffect(() => {
        if (abaAtiva === "agendamento") {
            carregarDadosAgendamento();
        }
    }, [abaAtiva]);

    // Busca horários livres sempre que um médico for selecionado
    useEffect(() => {
        if (!medicoSelecionado) {
            setHorarios([]);
            setHorarioSelecionado("");
            return;
        }

        fetch(`${API_URL}/horarios/${medicoSelecionado}`)
            .then((res) => res.json())
            .then((data) => {
                setHorarios(data);
                setHorarioSelecionado("");
            });
    }, [medicoSelecionado]);

    // Envio do formulário de Cadastro
    const handleCadastrarPaciente = async (e) => {
        e.preventDefault();
        setFeedbackCadastro(null);

        try {
            const response = await fetch(`${API_URL}/pacientes`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formPaciente),
            });
            const data = await response.json();

            if (!response.ok) {
                setFeedbackCadastro({ tipo: "erro", texto: data.erro });
                return;
            }

            setFeedbackCadastro({ tipo: "sucesso", texto: data.mensagem });
            setPacienteSelecionado(String(data.id_paciente));
            setFormPaciente({
                nome: "",
                cpf: "",
                data_nascimento: "",
                telefone: "",
                email: "",
                senha: "",
            });
        } catch {
            setFeedbackCadastro({
                tipo: "erro",
                texto: "Erro de conexão com a API.",
            });
        }
    };

    // Envio do formulário de Agendamento
    const handleConfirmarAgendamento = async (e) => {
        e.preventDefault();
        setFeedbackAgendamento(null);

        try {
            const response = await fetch(`${API_URL}/agendamentos`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id_paciente: Number(pacienteSelecionado),
                    id_horario: Number(horarioSelecionado),
                }),
            });
            const data = await response.json();

            if (!response.ok) {
                setFeedbackAgendamento({ tipo: "erro", texto: data.erro });
                return;
            }

            setFeedbackAgendamento({ tipo: "sucesso", texto: data.mensagem });
            setHorarioSelecionado("");

            const resHorarios = await fetch(
                `${API_URL}/horarios/${medicoSelecionado}`,
            );
            setHorarios(await resHorarios.json());
        } catch {
            setFeedbackAgendamento({
                tipo: "erro",
                texto: "Erro de conexão com a API.",
            });
        }
    };

    const formatarData = (dataISO) => {
        const [ano, mes, dia] = dataISO.split("-");
        return `${dia}/${mes}/${ano}`;
    };

    return (
        <div className="min-h-screen bg-slate-100 text-slate-800">
            {/* Cabeçalho e Navegação entre as 2 Telas */}
            <header className="bg-blue-700 text-white shadow-md">
                <div className="max-w-4xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">
                            Clínica Saúde+
                        </h1>
                        <p className="text-xs text-blue-100">
                            Sistema de Agendamento de Consultas Médicas
                        </p>
                    </div>
                    <nav className="flex gap-2">
                        <button
                            onClick={() => setAbaAtiva("cadastro")}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                                abaAtiva === "cadastro"
                                    ? "bg-white text-blue-700 shadow"
                                    : "bg-blue-600 text-white hover:bg-blue-500"
                            }`}
                        >
                            1. Cadastro de Paciente
                        </button>
                        <button
                            onClick={() => setAbaAtiva("agendamento")}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                                abaAtiva === "agendamento"
                                    ? "bg-white text-blue-700 shadow"
                                    : "bg-blue-600 text-white hover:bg-blue-500"
                            }`}
                        >
                            2. Novo Agendamento
                        </button>
                    </nav>
                </div>
            </header>

            <main className="max-w-2xl mx-auto px-4 py-8">
                {/* TELA 1: CADASTRO DE PACIENTE */}
                {abaAtiva === "cadastro" && (
                    <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-800 mb-1">
                            Cadastro de Novo Paciente
                        </h2>
                        <p className="text-sm text-slate-500 mb-6">
                            Preencha os dados abaixo para registrar o paciente
                            no banco de dados.
                        </p>

                        {feedbackCadastro && (
                            <div
                                className={`mb-4 p-3 rounded-lg text-sm font-medium ${
                                    feedbackCadastro.tipo === "sucesso"
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : "bg-red-50 text-red-700 border border-red-200"
                                }`}
                            >
                                {feedbackCadastro.texto}
                            </div>
                        )}

                        <form
                            onSubmit={handleCadastrarPaciente}
                            className="space-y-4"
                        >
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Nome Completo
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Ex.: Ana Beatriz Souza"
                                    value={formPaciente.nome}
                                    onChange={(e) =>
                                        setFormPaciente({
                                            ...formPaciente,
                                            nome: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        CPF
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="000.000.000-00"
                                        value={formPaciente.cpf}
                                        onChange={(e) =>
                                            setFormPaciente({
                                                ...formPaciente,
                                                cpf: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Data de Nascimento
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={formPaciente.data_nascimento}
                                        onChange={(e) =>
                                            setFormPaciente({
                                                ...formPaciente,
                                                data_nascimento: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Telefone / WhatsApp
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="(99) 99999-9999"
                                        value={formPaciente.telefone}
                                        onChange={(e) =>
                                            setFormPaciente({
                                                ...formPaciente,
                                                telefone: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        E-mail
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        placeholder="paciente@email.com"
                                        value={formPaciente.email}
                                        onChange={(e) =>
                                            setFormPaciente({
                                                ...formPaciente,
                                                email: e.target.value,
                                            })
                                        }
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Senha de Acesso
                                </label>
                                <input
                                    type="password"
                                    required
                                    placeholder="Crie uma senha"
                                    value={formPaciente.senha}
                                    onChange={(e) =>
                                        setFormPaciente({
                                            ...formPaciente,
                                            senha: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                />
                            </div>

                            <div className="pt-2 flex justify-end gap-3">
                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm px-5 py-2.5 rounded-lg transition shadow-sm"
                                >
                                    Finalizar Cadastro
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                {/* TELA 2: NOVO AGENDAMENTO */}
                {abaAtiva === "agendamento" && (
                    <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-800 mb-1">
                            Novo Agendamento de Consulta
                        </h2>
                        <p className="text-sm text-slate-500 mb-6">
                            Selecione o paciente, o médico clínico geral e um
                            horário disponível na agenda.
                        </p>

                        {feedbackAgendamento && (
                            <div
                                className={`mb-4 p-3 rounded-lg text-sm font-medium ${
                                    feedbackAgendamento.tipo === "sucesso"
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : "bg-red-50 text-red-700 border border-red-200"
                                }`}
                            >
                                {feedbackAgendamento.texto}
                            </div>
                        )}

                        <form
                            onSubmit={handleConfirmarAgendamento}
                            className="space-y-5"
                        >
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Paciente
                                </label>
                                <select
                                    required
                                    value={pacienteSelecionado}
                                    onChange={(e) =>
                                        setPacienteSelecionado(e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-500 focus:outline-none"
                                >
                                    <option value="">
                                        -- Selecione um paciente cadastrado --
                                    </option>
                                    {pacientes.map((pac) => (
                                        <option
                                            key={pac.id_paciente}
                                            value={pac.id_paciente}
                                        >
                                            {pac.nome} (CPF: {pac.cpf})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Médico (Clínico Geral)
                                </label>
                                <select
                                    required
                                    value={medicoSelecionado}
                                    onChange={(e) =>
                                        setMedicoSelecionado(e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-500 focus:outline-none"
                                >
                                    <option value="">
                                        -- Selecione o médico --
                                    </option>
                                    {medicos.map((med) => (
                                        <option
                                            key={med.id_medico}
                                            value={med.id_medico}
                                        >
                                            {med.nome} — {med.crm}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {medicoSelecionado && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Horários Disponíveis
                                    </label>

                                    {horarios.length === 0 ? (
                                        <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                                            Não há horários livres para este
                                            médico no momento.
                                        </p>
                                    ) : (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                            {horarios.map((h) => {
                                                const selecionado =
                                                    String(h.id_horario) ===
                                                    horarioSelecionado;
                                                return (
                                                    <button
                                                        type="button"
                                                        key={h.id_horario}
                                                        onClick={() =>
                                                            setHorarioSelecionado(
                                                                String(
                                                                    h.id_horario,
                                                                ),
                                                            )
                                                        }
                                                        className={`p-3 rounded-lg border text-left transition ${
                                                            selecionado
                                                                ? "border-blue-600 bg-blue-50 text-blue-800 ring-2 ring-blue-200"
                                                                : "border-slate-200 hover:border-blue-400 bg-slate-50"
                                                        }`}
                                                    >
                                                        <div className="text-xs text-slate-500">
                                                            {formatarData(
                                                                h.data_consulta,
                                                            )}
                                                        </div>
                                                        <div className="text-sm font-semibold">
                                                            {h.hora_consulta.slice(
                                                                0,
                                                                5,
                                                            )}
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="pt-2 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={
                                        !pacienteSelecionado ||
                                        !horarioSelecionado
                                    }
                                    className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium text-sm px-5 py-2.5 rounded-lg transition shadow-sm"
                                >
                                    Confirmar Agendamento
                                </button>
                            </div>
                        </form>
                    </section>
                )}
            </main>
        </div>
    );
}
