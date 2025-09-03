import { useState } from "react";
import { Button } from "@/components/ui/button";

interface DiscTestFormProps {
  onSubmit: (result: {
    counts: Record<string, number>;
    predominant: string;
  }) => void;
  onCancel: () => void;
  loading?: boolean;
}
const questions = [
  {
    text: "Imagine que você está em um projeto de equipe. Qual papel você naturalmente assume?",
    options: [
      "Lidero e direciono as atividades para alcançar os objetivos rapidamente.",
      "Motivo a equipe, promovo a colaboração e mantenho um ambiente positivo.",
      "Garanto a estabilidade, sigo os processos e mantenho a harmonia do grupo.",
      "Analiso os detalhes, garantindo a qualidade e a precisão do trabalho.",
    ],
    disc: ["D", "I", "S", "C"],
  },
  {
    text: "Você está diante de uma mudança inesperada no trabalho. Qual a sua primeira reação?",
    options: [
      "Adapto-me rapidamente e busco soluções para os novos desafios.",
      "Vejo como oportunidade de inovar e envolver os outros na nova direção.",
      "Prefiro a rotina e levo um tempo para me ajustar, buscando segurança.",
      "Analiso cuidadosamente os riscos e implicações antes de agir.",
    ],
    disc: ["D", "I", "S", "C"],
  },
  {
    text: "Um conflito surge em sua equipe. Como você tende a agir?",
    options: [
      "Enfrento o problema diretamente, buscando uma resolução rápida.",
      "Tento mediar e buscar consenso, mantendo boas relações.",
      "Evito o confronto, mantendo a paz e a estabilidade.",
      "Coleto informações e apresento uma solução lógica baseada em fatos.",
    ],
    disc: ["D", "I", "S", "C"],
  },
  {
    text: "Ao tomar uma decisão importante, o que mais pesa para você?",
    options: [
      "Os resultados e a eficiência alcançados.",
      "O impacto que a decisão terá nas pessoas e no grupo.",
      "A segurança e a minimização de riscos.",
      "Os dados, fatos e a lógica da situação.",
    ],
    disc: ["D", "I", "S", "C"],
  },
  {
    text: "Quando inicia uma nova tarefa, qual é a sua principal preocupação?",
    options: [
      "Concluir com sucesso e superar expectativas.",
      "Garantir que todos estejam engajados e motivados.",
      "Executar de forma consistente e sem erros.",
      "Entender todos os requisitos e planejar cada etapa detalhadamente.",
    ],
    disc: ["D", "I", "S", "C"],
  },
  {
    text: "Se está sob forte pressão no trabalho, qual é sua reação mais comum?",
    options: [
      "Mantenho o foco no resultado e tomo decisões rápidas.",
      "Busco apoio da equipe e tento manter o otimismo.",
      "Mantenho a calma e sigo os procedimentos estabelecidos.",
      "Fico mais cauteloso e verifico tudo com maior rigor.",
    ],
    disc: ["D", "I", "S", "C"],
  },
  {
    text: "Qual é o estilo predominante da sua comunicação?",
    options: [
      "Direto, objetivo e focado em ações.",
      "Entusiasmado, persuasivo e voltado para pessoas.",
      "Calmo, paciente e focado em ouvir.",
      "Formal, preciso e baseado em fatos.",
    ],
    disc: ["D", "I", "S", "C"],
  },
  {
    text: "O que mais te motiva no ambiente de trabalho?",
    options: [
      "Desafios, autonomia e oportunidades de liderança.",
      "Reconhecimento, interação social e trabalho em equipe.",
      "Estabilidade, segurança e previsibilidade.",
      "Precisão, qualidade e aprofundar conhecimentos.",
    ],
    disc: ["D", "I", "S", "C"],
  },
  {
    text: "Quando recebe críticas ou feedback, como costuma reagir?",
    options: [
      "Aceito e busco melhorar, focando no resultado.",
      "Posso ficar abalado, mas tento entender a perspectiva do outro.",
      "Prefiro evitar, mas se for construtivo, aceito com cautela.",
      "Analiso a crítica logicamente e busco dados para validar ou refutar.",
    ],
    disc: ["D", "I", "S", "C"],
  },
  {
    text: "Em uma equipe, qual costuma ser sua principal contribuição?",
    options: [
      "Impulsionar a equipe e garantir a conclusão das tarefas.",
      "Construir relacionamentos, inspirar e facilitar a comunicação.",
      "Oferecer suporte, manter a coesão e garantir consistência.",
      "Fornecer análise crítica, garantindo exatidão e conformidade.",
    ],
    disc: ["D", "I", "S", "C"],
  }
];

export function DiscTestForm({
  onSubmit,
  onCancel,
  loading,
}: DiscTestFormProps) {
  const [answers, setAnswers] = useState<number[]>(
    Array(questions.length).fill(-1)
  );
  const [page, setPage] = useState(0);

  const questionsPerPage = 2;
  const totalPages = Math.ceil(questions.length / questionsPerPage);
  const startIdx = page * questionsPerPage;
  const endIdx = startIdx + questionsPerPage;

  const handleChange = (qIdx: number, optIdx: number) => {
    const newAnswers = [...answers];
    newAnswers[qIdx] = optIdx;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    const discCount: Record<string, number> = { D: 0, I: 0, S: 0, C: 0 };
    answers.forEach((ans, idx) => {
      if (ans >= 0) {
        const discType = questions[idx].disc[ans];
        discCount[discType]++;
      }
    });
    const result = Object.entries(discCount).sort((a, b) => b[1] - a[1])[0][0];
    let label = "";
    switch (result) {
      case "D":
        label = "Dominância (D)";
        break;
      case "I":
        label = "Influência (I)";
        break;
      case "S":
        label = "Estabilidade (S)";
        break;
      case "C":
        label = "Conformidade (C)";
        break;
    }
    onSubmit({
      counts: discCount,
      predominant: label,
    });
  };

  const canGoNext = answers.slice(startIdx, endIdx).every((a) => a >= 0);
  const canSubmit = answers.every((a) => a >= 0);

  return (
    <div className="space-y-2 px-2 py-2 flex flex-col items-center justify-center">
      <div className="space-y-2 w-full">
        {questions.slice(startIdx, endIdx).map((q, qIdx) => {
          const realIdx = startIdx + qIdx;
          return (
            <div
              key={realIdx}
              className="mb-2 bg-purple-700/5 border border-purple-700/60 p-4 rounded-lg"
            >
              <div className="font-semibold mb-4 text-xl text-white items-center gap-3">
                <div className="text-white">{q.text}</div>
              </div>
              <div className="">
                {q.options.map((opt, optIdx) => (
                  <label
                    key={optIdx}
                    className="flex items-center gap-2 cursor-pointer text-sm text-zinc-200 border py-2 rounded-lg border-purple-900/60 p-2 mb-2"
                  >
                    <input
                      type="radio"
                      name={`question-${realIdx}`}
                      checked={answers[realIdx] === optIdx}
                      onChange={() => handleChange(realIdx, optIdx)}
                      disabled={loading}
                      className="form-radio h-4 w-4 text-purple-600 focus:ring-purple-500 border-zinc-500 "
                    />
                    <span
                      className={
                        answers[realIdx] === optIdx
                          ? "font-bold text-purple-400"
                          : ""
                      }
                    >
                      {opt}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-between items-center w-full max-w-xl mt-8">
        <div className="flex justify-between gap-2 w-full">
          <Button
            className={`bg-purple-700 text-white hover:bg-purple-800 ${
              page == 0
                ? "opacity-50 cursor-not-allowed pointer-events-none"
                : ""
            }`}
            onClick={() => setPage(page - 1)}
            disabled={loading}
          >
            Voltar
          </Button>
          {page < totalPages - 1 && (
            <Button
              className={`bg-purple-700 text-white hover:bg-purple-800`}
              onClick={() => setPage(page + 1)}
              disabled={!canGoNext || loading}
            >
              Próximo
            </Button>
          )}
          {page === totalPages - 1 && (
            <Button
              className={`bg-purple-700 text-white hover:bg-purple-800`}
              onClick={handleSubmit}
              disabled={!canSubmit || loading}
            >
              {loading ? "Salvando..." : "Enviar resultado"}
            </Button>
          )}
        </div>
      </div>
      <div className="text-center text-sm text-zinc-400 mt-4">
        Página {page + 1} de {totalPages}
      </div>
    </div>
  );
}
