"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Clock, Keyboard, CheckCircle } from "lucide-react"

interface TypingExerciseProps {
  userType: "child" | "adult" | null
  onComplete: (results: any) => void
  onBack: () => void
}

export default function TypingExercise({ userType, onComplete, onBack }: TypingExerciseProps) {
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [currentInput, setCurrentInput] = useState("")
  const [completedWords, setCompletedWords] = useState<string[]>([])
  const [errors, setErrors] = useState<number[]>([])
  const [timeLeft, setTimeLeft] = useState(180) // 3 minutes
  const [isActive, setIsActive] = useState(false)
  const [startTime, setStartTime] = useState<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Sample words - in a real app, these would be more comprehensive
  const words =
    userType === "child"
      ? [
          "gato",
          "casa",
          "sol",
          "luna",
          "agua",
          "flor",
          "sol",
          "niño",
          "miel",
          "papa",
          "perro",
          "mesa",
          "silla",
          "libro",
          "loro",
          "papel",
          "color",
          "juego",
          "pelota",
          "amigo",
        ]
      : [
          "desarrollo",
          "tecnología",
          "comunicación",
          "responsabilidad",
          "organización",
          "creatividad",
          "innovación",
          "colaboración",
          "eficiencia",
          "productividad",
          "estrategia",
          "implementación",
          "evaluación",
          "optimización",
          "transformación",
          "sostenibilidad",
          "competitividad",
          "profesionalismo",
          "especialización",
          "globalización",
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

  useEffect(() => {
    if (isActive && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isActive, currentWordIndex])

  const startExercise = () => {
    setIsActive(true)
    setStartTime(Date.now())
    setTimeout(() => inputRef.current?.focus(), 100)
  }

  const handleInputChange = (value: string) => {
    setCurrentInput(value)

    // Check if word is completed
    if (value.endsWith(" ") || value === words[currentWordIndex]) {
      const typedWord = value.trim()
      const correctWord = words[currentWordIndex]

      setCompletedWords([...completedWords, typedWord])

      // Count errors
      if (typedWord !== correctWord) {
        setErrors([...errors, currentWordIndex])
      }

      // Move to next word
      if (currentWordIndex < words.length - 1) {
        setCurrentWordIndex(currentWordIndex + 1)
        setCurrentInput("")
      } else {
        handleFinish()
      }
    }
  }

  const handleFinish = () => {
    setIsActive(false)
    const totalTime = startTime ? (Date.now() - startTime) / 1000 : 180
    const wordsTyped = completedWords.length
    const correctWords = wordsTyped - errors.length
    const wpm = Math.round((wordsTyped / totalTime) * 60)
    const accuracy = wordsTyped > 0 ? (correctWords / wordsTyped) * 100 : 0

    const results = {
      exercise: "typing",
      wordsTyped,
      correctWords,
      errors: errors.length,
      wpm,
      accuracy,
      timeSpent: totalTime,
      userType,
    }

    onComplete(results)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const progress = ((currentWordIndex + 1) / words.length) * 100

  if (!isActive && currentWordIndex === 0 && completedWords.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <Button variant="ghost" size="sm" className="absolute left-4 top-4" onClick={onBack}>
              <ArrowLeft className="w-4 h-4" />
            </Button>

            <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <Keyboard className="w-10 h-10 text-white" />
            </div>

            <CardTitle className="text-2xl">
              {userType === "child" ? "¡Ejercicio de Escritura!" : "Ejercicio de Mecanografía"}
            </CardTitle>

            <div className="space-y-4 text-left mt-6">
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-semibold text-green-800 mb-2">Instrucciones:</h3>
                <ul className="text-sm text-green-700 space-y-1">
                  <li>
                    •{" "}
                    {userType === "child"
                      ? "Escribe cada palabra que aparece en pantalla"
                      : "Escriba cada palabra mostrada lo más rápido posible"}
                  </li>
                  <li>
                    •{" "}
                    {userType === "child"
                      ? "Presiona ESPACIO o ENTER cuando termines cada palabra"
                      : "Presione ESPACIO o ENTER al completar cada palabra"}
                  </li>
                  <li>
                    •{" "}
                    {userType === "child"
                      ? "Tienes 3 minutos para escribir todas las palabras"
                      : "Dispone de 3 minutos para completar el ejercicio"}
                  </li>
                  <li>
                    •{" "}
                    {userType === "child"
                      ? "¡Trata de no cometer errores!"
                      : "Mantenga un equilibrio entre velocidad y precisión"}
                  </li>
                </ul>
              </div>

              <div className="flex justify-between text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                <span>Palabras: {words.length}</span>
                <span>Tiempo: 3 minutos</span>
                <span>Nivel: {userType === "child" ? "Básico" : "Intermedio"}</span>
              </div>
            </div>
          </CardHeader>

          <CardContent className="text-center">
            <Button
              onClick={startExercise}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-8 py-3 text-lg"
            >
              {userType === "child" ? "¡Empezar a Escribir!" : "Comenzar Ejercicio"}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-4">
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-6">
        <div className="flex items-center justify-between bg-white/80 backdrop-blur-sm rounded-lg p-4 border border-green-100">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="font-semibold text-gray-900">Ejercicio de Mecanografía</h1>
              <p className="text-sm text-gray-600">
                Palabra {currentWordIndex + 1} de {words.length}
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

      {/* Typing Area */}
      <div className="max-w-2xl mx-auto">
        <Card className="border-2 border-green-200">
          <CardHeader className="text-center">
            <CardTitle className="text-lg text-gray-700 mb-4">
              {userType === "child" ? "Escribe esta palabra:" : "Escriba la siguiente palabra:"}
            </CardTitle>

            {/* Current Word Display */}
            <div className="text-4xl font-bold text-green-600 bg-green-50 p-6 rounded-lg mb-4 font-mono">
              {words[currentWordIndex]}
            </div>

            {/* Stats */}
            <div className="flex justify-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Correctas: {completedWords.length - errors.length}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-4 h-4 bg-red-500 rounded-full"></span>
                <span>Errores: {errors.length}</span>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {/* Input Field */}
            <div className="space-y-4">
              <input
                ref={inputRef}
                type="text"
                value={currentInput}
                onChange={(e) => handleInputChange(e.target.value)}
                className="w-full p-4 text-2xl text-center border-2 border-green-300 rounded-lg focus:border-green-500 focus:outline-none font-mono"
                placeholder={userType === "child" ? "Escribe aquí..." : "Escriba aquí..."}
                disabled={!isActive}
                autoComplete="off"
                spellCheck="false"
              />

              <div className="text-center text-sm text-gray-500">
                {userType === "child"
                  ? "Presiona ESPACIO o ENTER cuando termines"
                  : "Presione ESPACIO o ENTER al completar la palabra"}
              </div>
            </div>

            {/* Word Progress */}
            <div className="mt-6">
              <div className="flex flex-wrap gap-2 justify-center">
                {words.slice(0, Math.min(currentWordIndex + 5, words.length)).map((word, index) => (
                  <span
                    key={index}
                    className={`px-3 py-1 rounded-full text-sm ${
                      index < currentWordIndex
                        ? errors.includes(index)
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                        : index === currentWordIndex
                          ? "bg-green-200 text-green-800 font-semibold"
                          : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
