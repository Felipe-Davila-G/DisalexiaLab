"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Clock, Puzzle, Star, RotateCcw, CheckCircle, XCircle } from "lucide-react"

interface WordGameExerciseProps {
  userType: "child" | "adult" | null
  onComplete: (results: any) => void
  onBack: () => void
}

type GameType = "word-search" | "anagram" | "rhyme" | "syllable"

export default function WordGameExercise({ userType, onComplete, onBack }: WordGameExerciseProps) {
  const [currentGame, setCurrentGame] = useState(0)
  const [answers, setAnswers] = useState<boolean[]>([])
  const [timeLeft, setTimeLeft] = useState(360) // 6 minutes
  const [isActive, setIsActive] = useState(false)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)

  // Sample games - in a real app, these would be more comprehensive
  const games =
    userType === "child"
      ? [
          {
            type: "word-search" as GameType,
            question: "¿Cuál palabra está escondida en: CASAPERRO?",
            options: ["CASA", "PERO", "ARRO", "SAPE"],
            correct: "CASA",
            instruction: "Encuentra la palabra escondida",
          },
          {
            type: "rhyme" as GameType,
            question: "¿Qué palabra rima con GATO?",
            options: ["PATO", "CASA", "PERRO", "MESA"],
            correct: "PATO",
            instruction: "Encuentra la palabra que rima",
          },
          {
            type: "syllable" as GameType,
            question: "¿Cuántas sílabas tiene MARIPOSA?",
            options: ["2", "3", "4", "5"],
            correct: "4",
            instruction: "Cuenta las sílabas: MA-RI-PO-SA",
          },
          {
            type: "anagram" as GameType,
            question: "Ordena las letras: ROPER",
            options: ["PERRO", "PORRE", "REPOR", "PRORE"],
            correct: "PERRO",
            instruction: "Forma una palabra con estas letras",
          },
          {
            type: "word-search" as GameType,
            question: "¿Qué animal encuentras en: ELEFANTEAZUL?",
            options: ["FANTE", "ELEFANTE", "AZUL", "ANTE"],
            correct: "ELEFANTE",
            instruction: "Busca el animal escondido",
          },
        ]
      : [
          {
            type: "anagram" as GameType,
            question: "Forme una palabra con: OCINÓCATE",
            options: ["CONOCIATE", "OCEÁNICO", "ACEITONO", "CONOZCATE"],
            correct: "OCEÁNICO",
            instruction: "Reorganice las letras para formar una palabra válida",
          },
          {
            type: "word-search" as GameType,
            question: "Identifique la palabra técnica en: PSICOLOGÍAMODERNA",
            options: ["MODERNA", "PSICOLOGÍA", "LOGÍA", "SICOLOGÍA"],
            correct: "PSICOLOGÍA",
            instruction: "Encuentre el término profesional",
          },
          {
            type: "syllable" as GameType,
            question: "¿Cuántas sílabas tiene RESPONSABILIDAD?",
            options: ["5", "6", "7", "8"],
            correct: "7",
            instruction: "RES-PON-SA-BI-LI-DAD (7 sílabas)",
          },
          {
            type: "rhyme" as GameType,
            question: "¿Qué palabra tiene la misma terminación que CREATIVIDAD?",
            options: ["FELICIDAD", "CREATIVO", "ACTIVIDAD", "AMBAS A y C"],
            correct: "AMBAS A y C",
            instruction: "Identifique palabras con terminación similar",
          },
          {
            type: "anagram" as GameType,
            question: "Reorganice: COMUNICACIÓN",
            options: ["COMUNICACIÓN", "COMUNCACIÓN", "COMUNICASIÓN", "COMUNICACÍON"],
            correct: "COMUNICACIÓN",
            instruction: "Seleccione la ortografía correcta",
          },
        ]

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((timeLeft) => timeLeft - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      handleFinish()
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive, timeLeft])

  const startExercise = () => {
    setIsActive(true)
  }

  const handleAnswer = (answer: string) => {
    setSelectedAnswer(answer)
    setShowResult(true)

    const isCorrect = answer === games[currentGame].correct
    const newAnswers = [...answers, isCorrect]
    setAnswers(newAnswers)

    setTimeout(() => {
      if (currentGame < games.length - 1) {
        setCurrentGame(currentGame + 1)
        setSelectedAnswer(null)
        setShowResult(false)
      } else {
        handleFinish()
      }
    }, 2500)
  }

  const handleFinish = () => {
    setIsActive(false)
    const correctAnswers = answers.filter(Boolean).length
    const totalTime = 360 - timeLeft

    const results = {
      exercise: "wordgame",
      correctAnswers,
      totalQuestions: games.length,
      accuracy: (correctAnswers / games.length) * 100,
      timeSpent: totalTime,
      answers: answers,
      userType,
    }

    onComplete(results)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const progress = ((currentGame + 1) / games.length) * 100

  if (!isActive && currentGame === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <Button variant="ghost" size="sm" className="absolute left-4 top-4" onClick={onBack}>
              <ArrowLeft className="w-4 h-4" />
            </Button>

            <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <Puzzle className="w-10 h-10 text-white" />
            </div>

            <CardTitle className="text-2xl">
              {userType === "child" ? "¡Juegos de Palabras!" : "Ejercicios de Procesamiento Fonológico"}
            </CardTitle>

            <div className="space-y-4 text-left mt-6">
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-semibold text-purple-800 mb-2">Instrucciones:</h3>
                <ul className="text-sm text-purple-700 space-y-1">
                  <li>
                    •{" "}
                    {userType === "child"
                      ? "Resuelve diferentes tipos de juegos con palabras"
                      : "Complete ejercicios de análisis fonológico y léxico"}
                  </li>
                  <li>
                    •{" "}
                    {userType === "child"
                      ? "Encuentra palabras escondidas, rimas y sílabas"
                      : "Trabaje con anagramas, patrones y estructuras de palabras"}
                  </li>
                  <li>
                    •{" "}
                    {userType === "child"
                      ? "Tienes 6 minutos para todos los juegos"
                      : "Dispone de 6 minutos para completar todos los ejercicios"}
                  </li>
                  <li>
                    •{" "}
                    {userType === "child"
                      ? "¡Piensa bien antes de responder!"
                      : "Analice cuidadosamente cada patrón antes de responder"}
                  </li>
                </ul>
              </div>

              <div className="flex justify-between text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                <span>Ejercicios: {games.length}</span>
                <span>Tiempo: 6 minutos</span>
                <span>Nivel: {userType === "child" ? "Medio" : "Avanzado"}</span>
              </div>
            </div>
          </CardHeader>

          <CardContent className="text-center">
            <Button
              onClick={startExercise}
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-8 py-3 text-lg"
            >
              {userType === "child" ? "¡Empezar a Jugar!" : "Comenzar Ejercicios"}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentGameData = games[currentGame]
  const getGameIcon = (type: GameType) => {
    switch (type) {
      case "word-search":
        return "🔍"
      case "anagram":
        return "🔤"
      case "rhyme":
        return "🎵"
      case "syllable":
        return "📝"
      default:
        return "🧩"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4">
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-6">
        <div className="flex items-center justify-between bg-white/80 backdrop-blur-sm rounded-lg p-4 border border-purple-100">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="font-semibold text-gray-900">Juegos de Palabras</h1>
              <p className="text-sm text-gray-600">
                Ejercicio {currentGame + 1} de {games.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Badge variant="outline" className="gap-1">
              <Clock className="w-3 h-3" />
              {formatTime(timeLeft)}
            </Badge>
            <div className="w-32">
              <Progress value={progress} className="h-2" />
            </div>
          </div>
        </div>
      </div>

      {/* Game */}
      <div className="max-w-2xl mx-auto">
        <Card className="border-2 border-purple-200">
          <CardHeader className="text-center">
            <div className="text-4xl mb-2">{getGameIcon(currentGameData.type)}</div>
            <Badge variant="outline" className="mb-4">
              {currentGameData.type === "word-search" && "Búsqueda de Palabras"}
              {currentGameData.type === "anagram" && "Anagrama"}
              {currentGameData.type === "rhyme" && "Rimas"}
              {currentGameData.type === "syllable" && "Sílabas"}
            </Badge>

            <CardTitle className="text-xl text-gray-900 mb-2">{currentGameData.question}</CardTitle>

            <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{currentGameData.instruction}</p>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 gap-3">
              {currentGameData.options.map((option, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className={`p-4 h-auto text-left justify-center text-lg transition-all ${
                    showResult
                      ? option === currentGameData.correct
                        ? "bg-green-100 border-green-500 text-green-700"
                        : option === selectedAnswer
                          ? "bg-red-100 border-red-500 text-red-700"
                          : "opacity-50"
                      : "hover:bg-purple-50 hover:border-purple-300"
                  }`}
                  onClick={() => !showResult && handleAnswer(option)}
                  disabled={showResult}
                >
                  <div className="flex items-center justify-center gap-3 w-full">
                    <span className="font-semibold">{option}</span>
                    {showResult && option === currentGameData.correct && (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    )}
                    {showResult && option === selectedAnswer && option !== currentGameData.correct && (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                </Button>
              ))}
            </div>

            {showResult && (
              <div className="mt-6 text-center">
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                    selectedAnswer === currentGameData.correct
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {selectedAnswer === currentGameData.correct ? (
                    <>
                      <Star className="w-4 h-4" />
                      {userType === "child" ? "¡Excelente!" : "Respuesta correcta"}
                    </>
                  ) : (
                    <>
                      <RotateCcw className="w-4 h-4" />
                      {userType === "child" ? "¡Sigue intentando!" : "Respuesta incorrecta"}
                    </>
                  )}
                </div>
                {selectedAnswer !== currentGameData.correct && (
                  <p className="text-sm text-gray-600 mt-2">
                    Respuesta correcta: <strong>{currentGameData.correct}</strong>
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
