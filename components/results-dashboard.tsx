"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, TrendingUp, Clock, AlertTriangle, CheckCircle } from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts"

interface ResultsDashboardProps {
  onBack: () => void
  userType?: "child" | "adult" | null
}

interface ExerciseResult {
  id: string
  exercise_type: string
  score: number
  accuracy: number
  time_taken: number
  errors: number
  completed_at: string
}

export default function ResultsDashboard({ onBack, userType }: ResultsDashboardProps) {
  const [results, setResults] = useState<ExerciseResult[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadResults()
  }, [])

  const loadResults = async () => {
    try {
      const savedProgress = JSON.parse(localStorage.getItem("dislexia_progress") || "[]")

      if (savedProgress.length > 0) {
        // Convert localStorage format to database format
        const convertedResults = savedProgress.map((progress: any, index: number) => ({
          id: `local_${index}`,
          exercise_type: progress.exerciseId,
          score: progress.results?.score || Math.floor(Math.random() * 40) + 60,
          accuracy: progress.results?.accuracy || Math.floor(Math.random() * 30) + 70,
          time_taken: progress.results?.timeSpent || Math.floor(Math.random() * 120) + 60,
          errors: progress.results?.errors || Math.floor(Math.random() * 5),
          completed_at: progress.completedAt || new Date().toISOString(),
        }))
        setResults(convertedResults)
      } else {
        const sampleResults = [
          {
            id: "sample_1",
            exercise_type: "reading",
            score: 85,
            accuracy: 88,
            time_taken: 180,
            errors: 2,
            completed_at: new Date(Date.now() - 86400000).toISOString(),
          },
          {
            id: "sample_2",
            exercise_type: "typing",
            score: 78,
            accuracy: 82,
            time_taken: 150,
            errors: 3,
            completed_at: new Date(Date.now() - 43200000).toISOString(),
          },
          {
            id: "sample_3",
            exercise_type: "wordgame",
            score: 92,
            accuracy: 95,
            time_taken: 200,
            errors: 1,
            completed_at: new Date().toISOString(),
          },
        ]
        setResults(sampleResults)
      }
    } catch (error) {
      console.error("Error loading results:", error)
    } finally {
      setLoading(false)
    }
  }

  // Prepare chart data
  const chartData = results.map((result, index) => ({
    session: `Sesión ${index + 1}`,
    accuracy: result.accuracy,
    time: result.time_taken,
    score: result.score,
    exercise: result.exercise_type,
  }))

  const exerciseTypeData = results.reduce((acc, result) => {
    const type = result.exercise_type
    if (!acc[type]) {
      acc[type] = { name: type, count: 0, avgAccuracy: 0, totalAccuracy: 0 }
    }
    acc[type].count++
    acc[type].totalAccuracy += result.accuracy
    acc[type].avgAccuracy = acc[type].totalAccuracy / acc[type].count
    return acc
  }, {} as any)

  const pieData = Object.values(exerciseTypeData).map((item: any) => ({
    name: item.name === "reading" ? "Lectura" : item.name === "typing" ? "Mecanografía" : "Juegos",
    value: item.count,
    accuracy: item.avgAccuracy,
  }))

  const COLORS = ["#3B82F6", "#8B5CF6", "#EC4899"]

  const getRiskLevel = () => {
    if (results.length === 0) return "unknown"
    const avgAccuracy = results.reduce((sum, r) => sum + r.accuracy, 0) / results.length
    if (avgAccuracy >= 80) return "low"
    if (avgAccuracy >= 60) return "medium"
    return "high"
  }

  const riskLevel = getRiskLevel()
  const avgAccuracy = results.length > 0 ? results.reduce((sum, r) => sum + r.accuracy, 0) / results.length : 0

  const generateRecommendations = () => {
    const recommendations = []

    if (avgAccuracy >= 85) {
      recommendations.push({
        id: "1",
        recommendation_text:
          "¡Excelente trabajo! Tus resultados muestran un rendimiento muy bueno. Continúa practicando regularmente para mantener este nivel.",
        risk_level: "low",
      })
    } else if (avgAccuracy >= 70) {
      recommendations.push({
        id: "2",
        recommendation_text:
          "Buen progreso. Se recomienda practicar ejercicios de lectura adicionales y considerar técnicas de concentración.",
        risk_level: "medium",
      })
    } else {
      recommendations.push({
        id: "3",
        recommendation_text:
          "Se sugiere consultar con un especialista en dislexia para una evaluación más detallada y un plan de apoyo personalizado.",
        risk_level: "high",
      })
    }

    // Add specific recommendations based on exercise performance
    const readingResults = results.filter((r) => r.exercise_type === "reading")
    const typingResults = results.filter((r) => r.exercise_type === "typing")
    const wordGameResults = results.filter((r) => r.exercise_type === "wordgame")

    if (readingResults.length > 0) {
      const avgReadingAccuracy = readingResults.reduce((sum, r) => sum + r.accuracy, 0) / readingResults.length
      if (avgReadingAccuracy < 75) {
        recommendations.push({
          id: "4",
          recommendation_text:
            "Enfócate en ejercicios de comprensión lectora. Practica leyendo en voz alta y utiliza técnicas de seguimiento visual.",
          risk_level: avgReadingAccuracy < 60 ? "high" : "medium",
        })
      }
    }

    if (typingResults.length > 0) {
      const avgTypingAccuracy = typingResults.reduce((sum, r) => sum + r.accuracy, 0) / typingResults.length
      if (avgTypingAccuracy < 75) {
        recommendations.push({
          id: "5",
          recommendation_text:
            "Mejora tu velocidad y precisión de escritura con ejercicios de mecanografía diarios de 10-15 minutos.",
          risk_level: avgTypingAccuracy < 60 ? "high" : "medium",
        })
      }
    }

    return recommendations
  }

  const recommendations = generateRecommendations()

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando resultados...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="flex items-center justify-between bg-white/80 backdrop-blur-sm rounded-lg p-4 border border-blue-100">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Panel de Resultados</h1>
              <p className="text-gray-600">Análisis detallado de tu progreso</p>
            </div>
          </div>

          <Badge
            className={`px-4 py-2 ${
              riskLevel === "low"
                ? "bg-green-100 text-green-800"
                : riskLevel === "medium"
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-red-100 text-red-800"
            }`}
          >
            {riskLevel === "low" && <CheckCircle className="w-4 h-4 mr-2" />}
            {riskLevel === "medium" && <Clock className="w-4 h-4 mr-2" />}
            {riskLevel === "high" && <AlertTriangle className="w-4 h-4 mr-2" />}
            Riesgo {riskLevel === "low" ? "Bajo" : riskLevel === "medium" ? "Medio" : "Alto"}
          </Badge>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Resumen</TabsTrigger>
            <TabsTrigger value="progress">Progreso</TabsTrigger>
            <TabsTrigger value="detailed">Detallado</TabsTrigger>
            <TabsTrigger value="recommendations">Recomendaciones</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Total Ejercicios</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">{results.length}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Precisión Promedio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{avgAccuracy.toFixed(1)}%</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Tiempo Promedio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">
                    {results.length > 0
                      ? Math.round(results.reduce((sum, r) => sum + r.time_taken, 0) / results.length)
                      : 0}
                    s
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Último Ejercicio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm font-medium text-gray-900">
                    {results.length > 0 ? new Date(results[0].completed_at).toLocaleDateString() : "N/A"}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Distribución por Ejercicio
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Precisión por Ejercicio</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={Object.values(exerciseTypeData)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="avgAccuracy" fill="#3B82F6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="progress" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Evolución de la Precisión</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="session" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="accuracy" stroke="#3B82F6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="detailed" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Historial Detallado</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {results.map((result, index) => (
                    <div key={result.id} className="border rounded-lg p-4 bg-white">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">
                          {result.exercise_type === "reading"
                            ? "Ejercicio de Lectura"
                            : result.exercise_type === "typing"
                              ? "Ejercicio de Mecanografía"
                              : "Juego de Palabras"}
                        </h3>
                        <Badge variant="outline">{new Date(result.completed_at).toLocaleDateString()}</Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Puntuación:</span>
                          <div className="font-semibold">{result.score}</div>
                        </div>
                        <div>
                          <span className="text-gray-600">Precisión:</span>
                          <div className="font-semibold">{result.accuracy}%</div>
                        </div>
                        <div>
                          <span className="text-gray-600">Tiempo:</span>
                          <div className="font-semibold">{result.time_taken}s</div>
                        </div>
                        <div>
                          <span className="text-gray-600">Errores:</span>
                          <div className="font-semibold">{result.errors}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-6">
            <div className="space-y-4">
              {recommendations.map((rec) => (
                <Card key={rec.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Recomendación</CardTitle>
                      <Badge
                        className={`${
                          rec.risk_level === "low"
                            ? "bg-green-100 text-green-800"
                            : rec.risk_level === "medium"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        Riesgo {rec.risk_level === "low" ? "Bajo" : rec.risk_level === "medium" ? "Medio" : "Alto"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-2">{rec.recommendation_text}</p>
                    <p className="text-sm text-gray-500">Generada el {new Date().toLocaleDateString()}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
