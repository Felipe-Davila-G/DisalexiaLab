"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Clock, CheckCircle, XCircle } from "lucide-react"

interface ReadingExerciseProps {
  userType: "child" | "adult" | null
  onComplete: (results: any) => void
  onBack: () => void
}

export default function ReadingExercise({ userType, onComplete, onBack }: ReadingExerciseProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<boolean[]>([])
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes
  const [isActive, setIsActive] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)

  // Sample questions - in a real app, these would come from a database
  const questions =
    userType === "child"
      ? [
          {
            text: "Lee la siguiente palabra:",
            word: "GATO",
            options: ["GATO", "GOTA", "GATO", "GATA"],
            correct: 0,
            type: "word-recognition",
          },
          {
            text: "¿Cuál palabra es diferente?",
            word: "",
            options: ["CASA", "MASA", "CASA", "CASA"],
            correct: 1,
            type: "difference",
          },
          {
            text: "Lee esta frase: 'El perro corre'",
            word: "¿Qué hace el perro?",
            options: ["Camina", "Corre", "Salta", "Duerme"],
            correct: 1,
            type: "comprehension",
          },
          {
            text: "Encuentra la palabra correcta:",
            word: "P_RRO",
            options: ["PARRO", "PERRO", "PIRRO", "PURRO"],
            correct: 1,
            type: "completion",
          },
          {
            text: "¿Cuáles letras están al revés?",
            word: "bATO",
            options: ["b", "A", "T", "O"],
            correct: 0,
            type: "reversal",
          },
        ]
      : [
          {
            text: "Identifica la palabra con error ortográfico:",
            word: "",
            options: ["Excelente", "Definitibo", "Importante", "Necesario"],
            correct: 1,
            type: "spelling",
          },
          {
            text: "Complete la analogía: Libro es a leer como cuchillo es a:",
            word: "",
            options: ["Cocinar", "Cortar", "Metal", "Afilar"],
            correct: 1,
            type: "analogy",
          },
          {
            text: "¿Cuál es el sinónimo de 'perspicaz'?",
            word: "",
            options: ["Confuso", "Astuto", "Lento", "Obvio"],
            correct: 1,
            type: "synonym",
          },
          {
            text: "Identifique el error en: 'Havía una vez un rey'",
            word: "",
            options: ["Havía", "una", "vez", "rey"],
            correct: 0,
            type: "grammar",
          },
          {
            text: "¿Qué palabra NO pertenece al grupo?",
            word: "",
            options: ["Automóvil", "Bicicleta", "Avión", "Manzana"],
            correct: 3,
            type: "categorization",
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

  const handleAnswer = (answerIndex: number) => {
    setSelectedAnswer(answerIndex)
    setShowResult(true)

    const isCorrect = answerIndex === questions[currentQuestion].correct
    const newAnswers = [...answers, isCorrect]
    setAnswers(newAnswers)

    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1)
        setSelectedAnswer(null)
        setShowResult(false)
      } else {
        handleFinish()
      }
    }, 2000)
  }

  const handleFinish = () => {
    setIsActive(false)
    const correctAnswers = answers.filter(Boolean).length
    const totalTime = 300 - timeLeft

    const results = {
      exercise: "reading",
      correctAnswers,
      totalQuestions: questions.length,
      accuracy: (correctAnswers / questions.length) * 100,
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

  if (!isActive && currentQuestion === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <Button variant="ghost" size="sm" className="absolute left-4 top-4" onClick={onBack}>
              <ArrowLeft className="w-4 h-4" />
            </Button>

            <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <Clock className="w-10 h-10 text-white" />
            </div>

            <CardTitle className="text-2xl">
              {userType === "child" ? "¡Ejercicio de Lectura!" : "Ejercicio de Comprensión Lectora"}
            </CardTitle>

            <div className="space-y-4 text-left mt-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-800 mb-2">Instrucciones:</h3>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• {userType === "child" ? "Lee cada pregunta con cuidado" : "Lea cada pregunta atentamente"}</li>
                  <li>
                    • {userType === "child" ? "Elige la respuesta correcta" : "Seleccione la respuesta más apropiada"}
                  </li>
                  <li>
                    •{" "}
                    {userType === "child"
                      ? "Tienes 5 minutos para completar todo"
                      : "Dispone de 5 minutos para completar el ejercicio"}
                  </li>
                  <li>
                    •{" "}
                    {userType === "child"
                      ? "¡No te preocupes si no sabes alguna!"
                      : "Responda según su primer instinto"}
                  </li>
                </ul>
              </div>

              <div className="flex justify-between text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                <span>Preguntas: {questions.length}</span>
                <span>Tiempo: 5 minutos</span>
                <span>Dificultad: {userType === "child" ? "Fácil" : "Intermedio"}</span>
              </div>
            </div>
          </CardHeader>

          <CardContent className="text-center">
            <Button
              onClick={startExercise}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-8 py-3 text-lg"
            >
              {userType === "child" ? "¡Empezar a Jugar!" : "Comenzar Ejercicio"}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentQ = questions[currentQuestion]
  const progress = ((currentQuestion + 1) / questions.length) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4">
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-6">
        <div className="flex items-center justify-between bg-white/80 backdrop-blur-sm rounded-lg p-4 border border-blue-100">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="font-semibold text-gray-900">Ejercicio de Lectura</h1>
              <p className="text-sm text-gray-600">
                Pregunta {currentQuestion + 1} de {questions.length}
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

      {/* Question */}
      <div className="max-w-2xl mx-auto">
        <Card className="border-2 border-blue-200">
          <CardHeader className="text-center">
            <CardTitle className="text-xl text-gray-900">{currentQ.text}</CardTitle>
            {currentQ.word && (
              <div className="text-3xl font-bold text-blue-600 bg-blue-50 p-4 rounded-lg mt-4">{currentQ.word}</div>
            )}
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 gap-3">
              {currentQ.options.map((option, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className={`p-4 h-auto text-left justify-start text-lg transition-all ${
                    showResult
                      ? index === currentQ.correct
                        ? "bg-green-100 border-green-500 text-green-700"
                        : index === selectedAnswer
                          ? "bg-red-100 border-red-500 text-red-700"
                          : "opacity-50"
                      : "hover:bg-blue-50 hover:border-blue-300"
                  }`}
                  onClick={() => !showResult && handleAnswer(index)}
                  disabled={showResult}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-semibold ${
                        showResult
                          ? index === currentQ.correct
                            ? "bg-green-500 border-green-500 text-white"
                            : index === selectedAnswer
                              ? "bg-red-500 border-red-500 text-white"
                              : "border-gray-300 text-gray-500"
                          : "border-blue-300 text-blue-600"
                      }`}
                    >
                      {String.fromCharCode(65 + index)}
                    </div>
                    <span>{option}</span>
                    {showResult && index === currentQ.correct && (
                      <CheckCircle className="w-5 h-5 text-green-500 ml-auto" />
                    )}
                    {showResult && index === selectedAnswer && index !== currentQ.correct && (
                      <XCircle className="w-5 h-5 text-red-500 ml-auto" />
                    )}
                  </div>
                </Button>
              ))}
            </div>

            {showResult && (
              <div className="mt-6 text-center">
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                    selectedAnswer === currentQ.correct ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  }`}
                >
                  {selectedAnswer === currentQ.correct ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      {userType === "child" ? "¡Correcto!" : "Respuesta correcta"}
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      {userType === "child" ? "¡Inténtalo de nuevo!" : "Respuesta incorrecta"}
                    </>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
