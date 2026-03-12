import { useState } from "react";
import {
  UserCheck,
  UserX,
  UserPlus,
  Trash2,
  Send,
} from "lucide-react";

// Mock de dados - mapeia números de telefone para informações de convidados
const convidadosData: Record<
  string,
  { nome: string; acompanhantes: number }
> = {
  "11999999999": { nome: "João Silva", acompanhantes: 3 },
  "11988888888": { nome: "Maria Santos", acompanhantes: 2 },
  "11977777777": { nome: "Pedro Oliveira", acompanhantes: 1 },
  "11966666666": { nome: "Ana Costa", acompanhantes: 4 },
  "11955555555": { nome: "Carlos Souza", acompanhantes: 0 },
};

export default function App() {
  const [telefone, setTelefone] = useState("");
  const [telaAtual, setTelaAtual] = useState<
    "entrada" | "confirmacao"
  >("entrada");
  const [convidado, setConvidado] = useState<{
    nome: string;
    acompanhantes: number;
  } | null>(null);
  const [confirmaPresenca, setConfirmaPresenca] = useState<
    boolean | null
  >(null);
  const [acompanhantesList, setAcompanhantesList] = useState<
    string[]
  >([]);
  const [nomeAcompanhante, setNomeAcompanhante] = useState("");

  const handleEntrar = () => {
    const convidadoEncontrado = convidadosData[telefone];

    if (convidadoEncontrado) {
      setConvidado(convidadoEncontrado);
      setTelaAtual("confirmacao");
    } else {
      alert("Número não encontrado na lista de convidados!");
    }
  };

  const handleAdicionarPessoa = () => {
    if (nomeAcompanhante.trim() === "") {
      alert("Por favor, insira um nome!");
      return;
    }

    if (
      convidado &&
      acompanhantesList.length >= convidado.acompanhantes
    ) {
      alert(
        `Você pode levar no máximo ${convidado.acompanhantes} pessoa(s)!`,
      );
      return;
    }

    setAcompanhantesList([
      ...acompanhantesList,
      nomeAcompanhante,
    ]);
    setNomeAcompanhante("");
  };

  const handleRemoverPessoa = (index: number) => {
    setAcompanhantesList(
      acompanhantesList.filter((_, i) => i !== index),
    );
  };

  const handleEnviar = () => {
    if (confirmaPresenca === null) {
      alert("Por favor, confirme sua presença!");
      return;
    }

    if (confirmaPresenca) {
      alert(
        `Presença confirmada!\nConvidado: ${convidado?.nome}\nAcompanhantes: ${acompanhantesList.length > 0 ? acompanhantesList.join(", ") : "Nenhum"}`,
      );
    } else {
      alert("Que pena que não poderá comparecer!");
    }

    // Resetar para a tela inicial
    setTelefone("");
    setTelaAtual("entrada");
    setConvidado(null);
    setConfirmaPresenca(null);
    setAcompanhantesList([]);
    setNomeAcompanhante("");
  };

  return (
    <div className="size-full min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
      {telaAtual === "entrada" ? (
        // Tela 1 - Entrada
        <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-md w-full">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl mb-4 text-gray-800">
              Boas-vindas a Lista de Presença!
            </h1>
            <p className="text-gray-600">
              Digite seu número de telefone para continuar
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <label
                htmlFor="telefone"
                className="block mb-2 text-gray-700"
              >
                Número de Telefone
              </label>
              <input
                id="telefone"
                type="tel"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="11999999999"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
              />
              <p className="text-xs text-gray-500 mt-2">
                Exemplos: 11999999999, 11988888888, 11977777777
              </p>
            </div>

            <button
              onClick={handleEntrar}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg transition-colors font-semibold text-lg"
            >
              Entrar
            </button>
          </div>
        </div>
      ) : (
        // Tela 2 - Confirmação
        <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-2xl w-full">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl mb-4 text-gray-800">
              Olá, {convidado?.nome}!
            </h1>
            <p className="text-xl text-gray-600">
              Você está convidado(a)!
            </p>
          </div>

          {/* Confirmação de Presença */}
          <div className="mb-8">
            <p className="text-gray-700 mb-4 text-center">
              Você confirma sua presença?
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => setConfirmaPresenca(true)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
                  confirmaPresenca === true
                    ? "bg-green-600 text-white shadow-lg scale-105"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                <UserCheck size={20} />
                Sim
              </button>
              <button
                onClick={() => setConfirmaPresenca(false)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
                  confirmaPresenca === false
                    ? "bg-red-600 text-white shadow-lg scale-105"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                <UserX size={20} />
                Não
              </button>
            </div>
          </div>

          {/* Acompanhantes */}
          {confirmaPresenca === true && (
            <div className="mb-8 border-t pt-8">
              <div className="bg-blue-50 p-4 rounded-lg mb-6">
                <p className="text-gray-700 text-center">
                  Você pode levar mais{" "}
                  <span className="font-bold text-blue-600">
                    {convidado?.acompanhantes}
                  </span>{" "}
                  pessoa(s)
                </p>
                <p className="text-sm text-gray-600 text-center mt-1">
                  Adicionados: {acompanhantesList.length} /{" "}
                  {convidado?.acompanhantes}
                </p>
              </div>

              {/* Adicionar Pessoa */}
              <div className="mb-6">
                <label
                  htmlFor="nomeAcompanhante"
                  className="block mb-2 text-gray-700"
                >
                  Nome do Acompanhante
                </label>
                <div className="flex gap-2">
                  <input
                    id="nomeAcompanhante"
                    type="text"
                    value={nomeAcompanhante}
                    onChange={(e) =>
                      setNomeAcompanhante(e.target.value)
                    }
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        handleAdicionarPessoa();
                      }
                    }}
                    placeholder="Digite o nome"
                    className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
                  />
                  <button
                    onClick={handleAdicionarPessoa}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <UserPlus size={20} />
                    Adicionar
                  </button>
                </div>
              </div>

              {/* Lista de Acompanhantes */}
              {acompanhantesList.length > 0 && (
                <div className="space-y-2">
                  <p className="text-gray-700 mb-2">
                    Acompanhantes:
                  </p>
                  {acompanhantesList.map((nome, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
                    >
                      <span className="text-gray-800">
                        {nome}
                      </span>
                      <button
                        onClick={() =>
                          handleRemoverPessoa(index)
                        }
                        className="text-red-600 hover:text-red-800 transition-colors p-2"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Botão Enviar */}
          <button
            onClick={handleEnviar}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg transition-colors font-semibold text-lg flex items-center justify-center gap-2"
          >
            <Send size={20} />
            Enviar
          </button>
        </div>
      )}
    </div>
  );
}