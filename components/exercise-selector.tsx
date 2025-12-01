"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BookOpen, Keyboard, Puzzle, Clock, Star, Play, ArrowLeft, Trophy, Target, LogOut } from "lucide-react"
import ReadingExercise from "@/components/exercises/reading-exercise"
import TypingExercise from "@/components/exercises/typing-exercise"
import WordGameExercise from "@/components/exercises/word-game-exercise"
import ResultsDashboard from "@/components/results-dashboard"

interface ExerciseSelectorProps {
  userType: "child" | "adult" | null
}

type ExerciseType = "reading" | "typing" | "wordgame" | null

export default function ExerciseSelector({ userType }: ExerciseSelectorProps) {
  const [currentExercise, setCurrentExercise] = useState<ExerciseType>(null)
  const [completedExercises, setCompletedExercises] = useState<string[]>([])
  const [showResults, setShowResults] = useState(false)

  const savedProgress =
    typeof window !== "undefined" ? JSON.parse(localStorage.getItem("dislexia_progress") || "[]") : []

  const exercises = [
    {
      id: "reading",
      title: "Ejercicios de Lectura",
      description:
        userType === "child"
          ? "Lee palabras y frases divertidas. ¡Encuentra las diferencias!"
          : "Ejercicios de comprensión lectora y identificación de patrones",
      icon: BookOpen,
      color: "from-blue-400 to-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      duration: "10-15 min",
      difficulty: userType === "child" ? "Fácil" : "Intermedio",
    },
    {
      id: "typing",
      title: "Mecanografía",
      description:
        userType === "child"
          ? "Escribe palabras rápido y sin errores. ¡Como un juego!"
          : "Evaluación de velocidad y precisión en escritura",
      icon: Keyboard,
      color: "from-green-400 to-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      duration: "8-12 min",
      difficulty: userType === "child" ? "Fácil" : "Intermedio",
    },
    {
      id: "wordgame",
      title: "Juegos de Palabras",
      description:
        userType === "child"
          ? "Encuentra palabras ocultas y completa puzzles divertidos"
          : "Ejercicios de procesamiento fonológico y memoria de trabajo",
      icon: Puzzle,
      color: "from-purple-400 to-purple-600",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
      duration: "12-18 min",
      difficulty: userType === "child" ? "Medio" : "Avanzado",
    },
  ]

  const handleExerciseComplete = (exerciseId: string, results: any) => {
    const newCompleted = [...completedExercises, exerciseId]
    setCompletedExercises(newCompleted)

    const progress = {
      exerciseId,
      results,
      completedAt: new Date().toISOString(),
      userType,
    }

    const allProgress = [...savedProgress, progress]
    localStorage.setItem("dislexia_progress", JSON.stringify(allProgress))

    setCurrentExercise(null)
  }

  const handleBackToSelector = () => {
    setCurrentExercise(null)
  }

  const progressPercentage = (completedExercises.length / exercises.length) * 100

  if (currentExercise === "reading") {
    return (
      <ReadingExercise
        userType={userType}
        onComplete={(results) => handleExerciseComplete("reading", results)}
        onBack={handleBackToSelector}
      />
    )
  }

  if (currentExercise === "typing") {
    return (
      <TypingExercise
        userType={userType}
        onComplete={(results) => handleExerciseComplete("typing", results)}
        onBack={handleBackToSelector}
      />
    )
  }

  if (currentExercise === "wordgame") {
    return (
      <WordGameExercise
        userType={userType}
        onComplete={(results) => handleExerciseComplete("wordgame", results)}
        onBack={handleBackToSelector}
      />
    )
  }

  if (showResults) {
    return <ResultsDashboard userType={userType} onBack={() => setShowResults(false)} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <header className="bg-white/80 backdrop-blur-sm border-b border-blue-100 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => window.location.reload()}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Evaluación {userType === "child" ? "Infantil" : "para Adultos"}
                </h1>
                <p className="text-sm text-gray-600">Completa todos los ejercicios para obtener tu evaluación</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {completedExercises.length} de {exercises.length} completados
                </p>
                <Progress value={progressPercentage} className="w-32 h-2" />
              </div>
              {completedExercises.length === exercises.length && (
                <Badge className="bg-gradient-to-r from-green-500 to-green-600 text-white">
                  <Trophy className="w-3 h-3 mr-1" />
                  ¡Completado!
                </Badge>
              )}
            </div>
          </div>
        </div>
      </header>

      <section className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {userType === "child" ? "¡Vamos a jugar!" : "Selecciona un ejercicio"}
            </h2>
            <p className="text-gray-600 text-lg">
              {userType === "child"
                ? "Completa todos los juegos para descubrir tu superpoder de lectura"
                : "Cada ejercicio evalúa diferentes aspectos relacionados con la dislexia"}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {exercises.map((exercise) => {
              const isCompleted = completedExercises.includes(exercise.id)
              const Icon = exercise.icon

              return (
                <Card
                  key={exercise.id}
                  className={`${exercise.borderColor} border-2 hover:shadow-lg transition-all duration-300 ${
                    isCompleted ? "ring-2 ring-green-200 bg-green-50/50" : exercise.bgColor
                  }`}
                >
                  <CardHeader className="text-center pb-4">
                    <div
                      className={`w-16 h-16 bg-gradient-to-br ${exercise.color} rounded-2xl mx-auto mb-4 flex items-center justify-center relative`}
                    >
                      <Icon className="w-8 h-8 text-white" />
                      {isCompleted && (
                        <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                          <Star className="w-3 h-3 text-white fill-current" />
                        </div>
                      )}
                    </div>
                    <CardTitle className="text-xl">{exercise.title}</CardTitle>
                    <CardDescription className="text-sm">{exercise.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex justify-between text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {exercise.duration}
                      </div>
                      <div className="flex items-center gap-1">
                        <Target className="w-4 h-4" />
                        {exercise.difficulty}
                      </div>
                    </div>

                    <Button
                      className={`w-full bg-gradient-to-r ${exercise.color} hover:opacity-90 text-white gap-2`}
                      onClick={() => setCurrentExercise(exercise.id as ExerciseType)}
                      disabled={isCompleted}
                    >
                      {isCompleted ? (
                        <>
                          <Star className="w-4 h-4" />
                          Completado
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" />
                          {userType === "child" ? "¡Jugar!" : "Comenzar"}
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {completedExercises.length === exercises.length && (
            <div className="mt-12 text-center">
              <Card className="border-2 border-green-200 bg-green-50">
                <CardHeader>
                  <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <Trophy className="w-10 h-10 text-white" />
                  </div>
                  <CardTitle className="text-2xl text-green-800">
                    {userType === "child" ? "¡Felicitaciones!" : "Evaluación Completada"}
                  </CardTitle>
                  <CardDescription className="text-green-700">
                    {userType === "child"
                      ? "Has completado todos los ejercicios. ¡Eres increíble!"
                      : "Has completado todos los ejercicios de evaluación"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button
                      className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                      onClick={() => setShowResults(true)}
                    >
                      Ver Resultados Detallados
                    </Button>
                    <Button
                      variant="outline"
                      className="border-gray-300 text-gray-700 hover:bg-gray-50 bg-transparent"
                      onClick={() => {
                        localStorage.removeItem("dislexia_user")
                        localStorage.removeItem("dislexia_session")
                        window.location.reload()
                      }}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Salir
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
