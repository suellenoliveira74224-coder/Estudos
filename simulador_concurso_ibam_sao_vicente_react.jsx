import React, { useEffect, useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Trophy, Clock3, RotateCcw, BookOpen, BarChart3 } from 'lucide-react'

const QUESTION_BANK = [
  {
    id: 1,
    difficulty: 'Fácil',
    theme: 'Lei de Acesso à Informação',
    type: 'multiple',
    question: 'Segundo a LAI, a publicidade é considerada:',
    options: [
      'Exceção administrativa',
      'Regra geral da Administração Pública',
      'Conduta vedada',
      'Medida facultativa'
    ],
    answer: 'Regra geral da Administração Pública',
    explanation: 'A Lei de Acesso à Informação estabelece que a publicidade é a regra e o sigilo é exceção.'
  },
  {
    id: 2,
    difficulty: 'Fácil',
    theme: 'Improbidade Administrativa',
    type: 'boolean',
    question: 'Após a reforma de 2021, a improbidade culposa deixou de existir.',
    options: ['Verdadeiro', 'Falso'],
    answer: 'Verdadeiro',
    explanation: 'Atualmente exige-se dolo para configuração de improbidade administrativa.'
  },
  {
    id: 3,
    difficulty: 'Médio',
    theme: 'Governo Digital',
    type: 'multiple',
    question: 'O princípio “once only” significa que:',
    options: [
      'O cidadão deve fornecer informações ao Estado apenas uma vez',
      'O Estado pode exigir documentos ilimitadamente',
      'A Administração atua sem tecnologia',
      'Os serviços serão exclusivamente presenciais'
    ],
    answer: 'O cidadão deve fornecer informações ao Estado apenas uma vez',
    explanation: 'A Lei do Governo Digital busca evitar repetição de entrega de documentos.'
  },
  {
    id: 4,
    difficulty: 'Difícil',
    theme: 'Licitações',
    type: 'multiple',
    question: 'Segundo a Lei 14.133/2021, qual princípio é expressamente previsto?',
    options: [
      'Princípio da segregação de funções',
      'Princípio da supremacia privada',
      'Princípio do sigilo absoluto',
      'Princípio da livre contratação irrestrita'
    ],
    answer: 'Princípio da segregação de funções',
    explanation: 'A nova lei de licitações trouxe expressamente diversos princípios modernos, incluindo segregação de funções.'
  },
  {
    id: 5,
    difficulty: 'Médio',
    theme: 'Artigo 37 da Constituição',
    type: 'boolean',
    question: 'O princípio da eficiência está previsto no artigo 37 da Constituição Federal.',
    options: ['Verdadeiro', 'Falso'],
    answer: 'Verdadeiro',
    explanation: 'O princípio da eficiência integra os princípios constitucionais da Administração Pública.'
  },
  {
    id: 6,
    difficulty: 'Difícil',
    theme: 'MROSC',
    type: 'multiple',
    question: 'O instrumento utilizado para parceria com OSCs visando atividade de interesse público proposta pela Administração é:',
    options: [
      'Termo de Fomento',
      'Contrato Administrativo',
      'Termo de Colaboração',
      'Concessão Pública'
    ],
    answer: 'Termo de Colaboração',
    explanation: 'O termo de colaboração é utilizado quando a iniciativa parte da Administração Pública.'
  }
]

function shuffleArray(array) {
  return [...array].sort(() => Math.random() - 0.5)
}

export default function ConcursoSimulator() {
  const [difficulty, setDifficulty] = useState('Fácil')
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [timeLeft, setTimeLeft] = useState(3600)
  const [history, setHistory] = useState([])

  const filteredQuestions = useMemo(() => {
    return QUESTION_BANK.filter(q => q.difficulty === difficulty)
  }, [difficulty])

  useEffect(() => {
    const saved = localStorage.getItem('ibam-history')
    if (saved) {
      setHistory(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    let timer
    if (started && !finished && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
    }

    if (timeLeft === 0) {
      finishExam()
    }

    return () => clearInterval(timer)
  }, [started, finished, timeLeft])

  function startExam() {
    const randomized = shuffleArray(filteredQuestions).map(q => ({
      ...q,
      options: shuffleArray(q.options)
    }))

    setQuestions(randomized)
    setAnswers({})
    setCurrentQuestion(0)
    setStarted(true)
    setFinished(false)
    setTimeLeft(randomized.length * 90)
  }

  function selectAnswer(questionId, option) {
    setAnswers(prev => ({
      ...prev,
      [questionId]: option
    }))
  }

  function finishExam() {
    setFinished(true)

    const correct = questions.filter(q => answers[q.id] === q.answer).length
    const wrong = questions.length - correct
    const percentage = Math.round((correct / questions.length) * 100)

    const attempt = {
      id: Date.now(),
      date: new Date().toLocaleString('pt-BR'),
      difficulty,
      correct,
      wrong,
      percentage
    }

    const updatedHistory = [attempt, ...history]
    setHistory(updatedHistory)
    localStorage.setItem('ibam-history', JSON.stringify(updatedHistory))
  }

  function resetExam() {
    setStarted(false)
    setFinished(false)
    setQuestions([])
    setAnswers({})
    setCurrentQuestion(0)
  }

  const current = questions[currentQuestion]

  const correctCount = questions.filter(q => answers[q.id] === q.answer).length
  const wrongCount = questions.length - correctCount

  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="max-w-7xl mx-auto space-y-6">

        <header className="bg-gradient-to-r from-indigo-700 to-violet-700 text-white rounded-3xl shadow-2xl p-8">
          <div className="flex flex-col lg:flex-row justify-between gap-6">
            <div>
              <h1 className="text-4xl font-bold mb-3">
                Simulador Concurso Público — IBAM São Vicente
              </h1>
              <p className="text-lg text-indigo-100 max-w-3xl">
                Plataforma completa de preparação para concursos públicos com questões embaralhadas, cronômetro, estatísticas, histórico de desempenho e correção automática.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 min-w-[300px]">
              <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-2">
                  <Clock3 className="w-5 h-5" />
                  <span className="font-semibold">Cronômetro</span>
                </div>
                <p className="text-sm text-indigo-100">Tempo automático por questão</p>
              </div>

              <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-5 h-5" />
                  <span className="font-semibold">Histórico</span>
                </div>
                <p className="text-sm text-indigo-100">Acompanhe sua evolução</p>
              </div>
            </div>
          </div>
        </header>

        {!started && (
          <div className="grid lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 rounded-3xl border-0 shadow-xl">
              <CardContent className="p-8 space-y-6">
                <div>
                  <h2 className="text-3xl font-bold mb-4">Configuração da Prova</h2>

                  <div className="grid md:grid-cols-3 gap-4">
                    {['Fácil', 'Médio', 'Difícil'].map(level => (
                      <button
                        key={level}
                        onClick={() => setDifficulty(level)}
                        className={`rounded-2xl border p-5 text-left transition-all ${difficulty === level
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg'
                          : 'bg-white hover:bg-slate-50'
                          }`}
                      >
                        <h3 className="font-bold text-xl mb-2">{level}</h3>
                        <p className="text-sm opacity-80">
                          Questões no estilo IBAM com foco em legislação administrativa.
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-6 border">
                  <h3 className="text-2xl font-semibold mb-4">Recursos Inclusos</h3>

                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    {[
                      'Questões embaralhadas automaticamente',
                      'Alternativas diferentes a cada tentativa',
                      'Questões de múltipla escolha',
                      'Questões de verdadeiro e falso',
                      'Correção automática',
                      'Controle de tempo',
                      'Histórico de desempenho',
                      'Simulação estilo prova real'
                    ].map(item => (
                      <div key={item} className="bg-white rounded-xl p-3 border">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={startExam}
                  className="w-full rounded-2xl py-7 text-xl font-bold"
                >
                  Iniciar Simulado
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-0 shadow-xl">
              <CardContent className="p-6 space-y-5">
                <div className="flex items-center gap-2">
                  <Trophy className="w-6 h-6 text-amber-500" />
                  <h2 className="text-2xl font-bold">Histórico</h2>
                </div>

                {history.length === 0 ? (
                  <p className="text-slate-500">Nenhuma tentativa realizada.</p>
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-auto pr-2">
                    {history.map(item => (
                      <div key={item.id} className="border rounded-2xl p-4 bg-slate-50">
                        <div className="flex justify-between mb-2">
                          <span className="font-semibold">{item.difficulty}</span>
                          <span className="text-sm text-slate-500">{item.date}</span>
                        </div>

                        <Progress value={item.percentage} className="mb-3" />

                        <div className="grid grid-cols-3 gap-2 text-sm">
                          <div className="bg-emerald-100 text-emerald-700 rounded-xl p-2 text-center">
                            {item.correct} acertos
                          </div>
                          <div className="bg-red-100 text-red-700 rounded-xl p-2 text-center">
                            {item.wrong} erros
                          </div>
                          <div className="bg-indigo-100 text-indigo-700 rounded-xl p-2 text-center">
                            {item.percentage}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {started && current && !finished && (
          <Card className="rounded-3xl border-0 shadow-2xl">
            <CardContent className="p-8 space-y-8">
              <div className="flex flex-col lg:flex-row justify-between gap-4 items-start lg:items-center">
                <div>
                  <h2 className="text-3xl font-bold mb-2">
                    Questão {currentQuestion + 1} de {questions.length}
                  </h2>
                  <p className="text-slate-600">
                    Tema: {current.theme}
                  </p>
                </div>

                <div className="bg-red-100 text-red-700 px-5 py-3 rounded-2xl font-bold text-xl">
                  {Math.floor(timeLeft / 60)
                    .toString()
                    .padStart(2, '0')}
                  :
                  {(timeLeft % 60).toString().padStart(2, '0')}
                </div>
              </div>

              <Progress
                value={((currentQuestion + 1) / questions.length) * 100}
              />

              <div className="bg-slate-50 rounded-2xl border p-6">
                <p className="text-2xl font-medium leading-relaxed">
                  {current.question}
                </p>
              </div>

              <div className="grid gap-4">
                {current.options.map(option => (
                  <button
                    key={option}
                    onClick={() => selectAnswer(current.id, option)}
                    className={`text-left rounded-2xl border p-5 transition-all ${answers[current.id] === option
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg'
                      : 'bg-white hover:bg-indigo-50 hover:border-indigo-300'
                      }`}
                  >
                    {option}
                  </button>
                ))}
              </div>

              <div className="flex justify-between gap-4">
                <Button
                  variant="outline"
                  className="rounded-2xl"
                  disabled={currentQuestion === 0}
                  onClick={() => setCurrentQuestion(prev => prev - 1)}
                >
                  Voltar
                </Button>

                {currentQuestion < questions.length - 1 ? (
                  <Button
                    className="rounded-2xl"
                    onClick={() => setCurrentQuestion(prev => prev + 1)}
                  >
                    Próxima Questão
                  </Button>
                ) : (
                  <Button
                    className="rounded-2xl bg-emerald-600 hover:bg-emerald-700"
                    onClick={finishExam}
                  >
                    Finalizar Prova
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {finished && (
          <div className="space-y-6">
            <Card className="rounded-3xl border-0 shadow-2xl">
              <CardContent className="p-8">
                <div className="flex flex-col lg:flex-row justify-between gap-6">
                  <div>
                    <h2 className="text-4xl font-bold mb-4">
                      Resultado Final
                    </h2>

                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="bg-emerald-100 text-emerald-700 rounded-2xl p-5 text-center">
                        <p className="text-sm font-medium">Acertos</p>
                        <p className="text-4xl font-bold">{correctCount}</p>
                      </div>

                      <div className="bg-red-100 text-red-700 rounded-2xl p-5 text-center">
                        <p className="text-sm font-medium">Erros</p>
                        <p className="text-4xl font-bold">{wrongCount}</p>
                      </div>

                      <div className="bg-indigo-100 text-indigo-700 rounded-2xl p-5 text-center">
                        <p className="text-sm font-medium">Aproveitamento</p>
                        <p className="text-4xl font-bold">
                          {Math.round((correctCount / questions.length) * 100)}%
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 min-w-[260px]">
                    <Button
                      onClick={startExam}
                      className="rounded-2xl py-6 text-lg"
                    >
                      <RotateCcw className="mr-2 w-5 h-5" />
                      Refazer Simulado
                    </Button>

                    <Button
                      variant="outline"
                      onClick={resetExam}
                      className="rounded-2xl py-6 text-lg"
                    >
                      <BookOpen className="mr-2 w-5 h-5" />
                      Voltar ao Menu
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-0 shadow-xl">
              <CardContent className="p-8 space-y-6">
                <h2 className="text-3xl font-bold">Correção das Questões</h2>

                {questions.map((q, index) => {
                  const userAnswer = answers[q.id]
                  const isCorrect = userAnswer === q.answer

                  return (
                    <div
                      key={q.id}
                      className={`rounded-2xl border p-6 ${isCorrect
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-red-50 border-red-200'
                        }`}
                    >
                      <div className="flex justify-between gap-4 mb-4">
                        <h3 className="text-xl font-semibold">
                          Questão {index + 1}
                        </h3>

                        <span
                          className={`px-4 py-1 rounded-full text-sm font-semibold ${isCorrect
                            ? 'bg-emerald-200 text-emerald-800'
                            : 'bg-red-200 text-red-800'
                            }`}
                        >
                          {isCorrect ? 'Acertou' : 'Errou'}
                        </span>
                      </div>

                      <p className="text-lg mb-4">{q.question}</p>

                      <div className="space-y-2 text-sm">
                        <p>
                          <strong>Sua resposta:</strong> {userAnswer || 'Não respondida'}
                        </p>

                        {!isCorrect && (
                          <p>
                            <strong>Resposta correta:</strong> {q.answer}
                          </p>
                        )}

                        <div className="bg-white rounded-xl p-4 border mt-4">
                          <strong>Comentário:</strong>
                          <p className="mt-2 text-slate-700">{q.explanation}</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
