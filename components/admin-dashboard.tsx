"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Users,
  BarChart3,
  FileText,
  Search,
  Download,
  Eye,
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  LogOut,
} from "lucide-react"

interface AdminDashboardProps {
  onLogout: () => void
}

interface UserResult {
  id: string
  name: string
  age: string
  userType: "child" | "adult"
  email: string
  phone: string
  completedAt: string
  exercises: {
    reading?: any
    typing?: any
    wordgame?: any
  }
  overallScore: number
  riskLevel: "low" | "medium" | "high"
  recommendations: string[]
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [results, setResults] = useState<UserResult[]>([])
  const [selectedUser, setSelectedUser] = useState<UserResult | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<"all" | "child" | "adult">("all")
  const [selectedUserForReport, setSelectedUserForReport] = useState<string>("")
  const [reportType, setReportType] = useState("general")
  const [dateRange, setDateRange] = useState("week")
  const [specialistNotes, setSpecialistNotes] = useState("")

  useEffect(() => {
    // Load results from localStorage and process them
    loadResults()
  }, [])

  const loadResults = () => {
    const savedProgress = JSON.parse(localStorage.getItem("dislexia_progress") || "[]")
    const savedUsers = JSON.parse(localStorage.getItem("dislexia_users") || "[]")

    const userResults: UserResult[] = []
    const userMap = new Map()

    // First, collect all registered users with their complete information
    savedUsers.forEach((user: any) => {
      userMap.set(user.id, {
        id: user.id,
        name: user.name, // Use real name from registration
        age: user.age?.toString() || "N/A", // Use real age
        userType: user.user_type || (user.age && user.age < 18 ? "child" : "adult"), // Fallback to age-based classification
        email: user.email,
        phone: user.phone,
        exercises: {},
        completedAt: user.created_at,
      })
    })

    // Then, add their exercise results by userId
    savedProgress.forEach((progress: any) => {
      const userId = progress.userId || "anonymous"

      // If user not in map yet, create anonymous entry (shouldn't happen with fixed flow)
      if (!userMap.has(userId)) {
        userMap.set(userId, {
          id: userId,
          name: "Usuario Anónimo",
          age: "N/A",
          userType: progress.userType || "adult", // Default to adult for anonymous
          email: "",
          phone: "",
          exercises: {},
          completedAt: progress.completedAt,
        })
      }

      const user = userMap.get(userId)
      user.exercises[progress.exerciseId] = progress.results
      // Update completedAt to most recent exercise
      if (new Date(progress.completedAt) > new Date(user.completedAt)) {
        user.completedAt = progress.completedAt
      }
    })

    // Calculate overall scores and risk levels
    userMap.forEach((user, userId) => {
      const { overallScore, riskLevel, recommendations } = calculateUserAssessment(user)
      userResults.push({
        ...user,
        overallScore,
        riskLevel,
        recommendations,
      })
    })

    setResults(userResults)
  }

  const calculateUserAssessment = (user: any) => {
    const exercises = user.exercises
    let totalScore = 0
    let exerciseCount = 0
    const recommendations: string[] = []

    // Reading exercise analysis
    if (exercises.reading) {
      const readingScore = exercises.reading.accuracy || 0
      totalScore += readingScore
      exerciseCount++

      if (readingScore < 60) {
        recommendations.push("Ejercicios adicionales de comprensión lectora")
        recommendations.push("Evaluación especializada en dislexia")
      } else if (readingScore < 80) {
        recommendations.push("Práctica regular de lectura")
      }
    }

    // Typing exercise analysis
    if (exercises.typing) {
      const typingScore = exercises.typing.accuracy || 0
      const wpm = exercises.typing.wpm || 0
      totalScore += typingScore
      exerciseCount++

      if (typingScore < 70 || (user.userType === "adult" && wpm < 20)) {
        recommendations.push("Ejercicios de coordinación motora fina")
        recommendations.push("Práctica de mecanografía estructurada")
      }
    }

    // Word game analysis
    if (exercises.wordgame) {
      const wordGameScore = exercises.wordgame.accuracy || 0
      totalScore += wordGameScore
      exerciseCount++

      if (wordGameScore < 65) {
        recommendations.push("Ejercicios de procesamiento fonológico")
        recommendations.push("Juegos de conciencia fonémica")
      }
    }

    const overallScore = exerciseCount > 0 ? totalScore / exerciseCount : 0

    // Determine risk level
    let riskLevel: "low" | "medium" | "high" = "low"
    if (overallScore < 60) {
      riskLevel = "high"
      recommendations.push("Consulta con especialista en dislexia recomendada")
    } else if (overallScore < 75) {
      riskLevel = "medium"
      recommendations.push("Seguimiento regular recomendado")
    } else {
      recommendations.push("Continuar con práctica regular")
    }

    return { overallScore: Math.round(overallScore), riskLevel, recommendations }
  }

  const filteredResults = results.filter((result) => {
    const matchesSearch = result.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter =
      filterType === "all" ||
      (filterType === "child" && result.userType === "child") ||
      (filterType === "adult" && result.userType === "adult")
    return matchesSearch && matchesFilter
  })

  const stats = {
    totalUsers: results.length,
    childUsers: results.filter((r) => r.userType === "child").length,
    adultUsers: results.filter((r) => r.userType === "adult").length,
    highRisk: results.filter((r) => r.riskLevel === "high").length,
    mediumRisk: results.filter((r) => r.riskLevel === "medium").length,
    lowRisk: results.filter((r) => r.riskLevel === "low").length,
  }

  const exportResults = () => {
    const dataStr = JSON.stringify(results, null, 2)
    const dataUri = "data:application/json;charset=utf-8," + encodeURIComponent(dataStr)
    const exportFileDefaultName = `dislexia-results-${new Date().toISOString().split("T")[0]}.json`

    const linkElement = document.createElement("a")
    linkElement.setAttribute("href", dataUri)
    linkElement.setAttribute("download", exportFileDefaultName)
    linkElement.click()
  }

  const getReportPreview = () => {
    if (!selectedUserForReport) return null

    const user = results.find((r) => r.id === selectedUserForReport)
    const userResult = results.find((r) => r.id === selectedUserForReport)

    if (!user || !userResult) return null

    const riskLevel = userResult.overallScore < 40 ? "Alto" : userResult.overallScore < 70 ? "Medio" : "Bajo"

    const recommendations = []
    if (userResult.overallScore < 70) {
      recommendations.push("Ejercicios adicionales de comprensión lectora")
      recommendations.push("Evaluación especializada en dislexia")
    }
    if (userResult.exercises.reading?.accuracy < 70) {
      recommendations.push("Ejercicios de coordinación motora fina")
      recommendations.push("Práctica de caligrafía estructurada")
    }
    if (userResult.exercises.typing?.accuracy < 70) {
      recommendations.push("Juegos de reconocimiento de palabras")
    }
    if (userResult.exercises.wordgame?.accuracy < 70) {
      recommendations.push("Juegos de conciencia fonémica")
    }
    if (userResult.overallScore < 50) {
      recommendations.push("Consulta con especialista en dislexia recomendada")
    }

    return {
      patient: user,
      reportType,
      dateRange,
      riskLevel,
      score: userResult.overallScore,
      notes: specialistNotes || "Sin observaciones adicionales.",
      recommendations,
    }
  }

  const reportPreview = getReportPreview()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Panel de Administración</h1>
                <p className="text-sm text-slate-600">DislexiaLab - Resultados y Evaluaciones</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
             
              <Button variant="outline" size="sm" onClick={onLogout} className="gap-2 bg-transparent">
                <LogOut className="w-4 h-4" />
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Resumen</TabsTrigger>
            <TabsTrigger value="users">Usuarios</TabsTrigger>
            <TabsTrigger value="details">Detalles</TabsTrigger>
            <TabsTrigger value="reports">Reportes</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Usuarios</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalUsers}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.childUsers} niños, {stats.adultUsers} adultos
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Riesgo Alto</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{stats.highRisk}</div>
                  <p className="text-xs text-muted-foreground">Requieren atención especializada</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Riesgo Medio</CardTitle>
                  <TrendingUp className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-600">{stats.mediumRisk}</div>
                  <p className="text-xs text-muted-foreground">Seguimiento recomendado</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Riesgo Bajo</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{stats.lowRisk}</div>
                  <p className="text-xs text-muted-foreground">Desarrollo típico</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Results */}
            <Card>
              <CardHeader>
                <CardTitle>Evaluaciones Recientes</CardTitle>
                <CardDescription>Últimos usuarios evaluados</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {results.slice(0, 5).map((result) => (
                    <div key={result.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            result.riskLevel === "high"
                              ? "bg-red-500"
                              : result.riskLevel === "medium"
                                ? "bg-yellow-500"
                                : "bg-green-500"
                          }`}
                        />
                        <div>
                          <p className="font-medium">{result.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {result.userType === "child" ? "Niño" : "Adulto"} • {result.age} años
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{result.overallScore}%</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(result.completedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <div className="flex gap-4 items-center">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar usuarios..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as "all" | "child" | "adult")}
                className="px-3 py-2 border rounded-md"
              >
                <option value="all">Todos ({stats.totalUsers})</option>
                <option value="child">Niños ({stats.childUsers})</option>
                <option value="adult">Adultos ({stats.adultUsers})</option>
              </select>
            </div>

            <div className="grid gap-4">
              {filteredResults.map((result) => (
                <Card key={result.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div
                        className={`w-3 h-3 rounded-full mt-1.5 ${
                          result.riskLevel === "high"
                            ? "bg-red-500"
                            : result.riskLevel === "medium"
                              ? "bg-yellow-500"
                              : "bg-green-500"
                        }`}
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{result.name}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                          <span>{result.userType === "child" ? "Niño" : "Adulto"}</span>
                          <span>{result.age} años</span>
                          <span>{new Date(result.completedAt).toLocaleDateString("es-ES")}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-2xl font-bold">{result.overallScore}%</p>
                        <Badge
                          variant={
                            result.riskLevel === "high"
                              ? "destructive"
                              : result.riskLevel === "medium"
                                ? "secondary"
                                : "default"
                          }
                        >
                          {result.riskLevel === "high"
                            ? "Alto Riesgo"
                            : result.riskLevel === "medium"
                              ? "Riesgo Medio"
                              : "Bajo Riesgo"}
                        </Badge>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setSelectedUser(result)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    {Object.keys(result.exercises).map((exercise) => (
                      <Badge key={exercise} variant="outline">
                        {exercise === "reading" ? "Lectura" : exercise === "typing" ? "Escritura" : "Palabras"}
                      </Badge>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Details Tab */}
          <TabsContent value="details" className="space-y-6">
            {selectedUser ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Detalle de Evaluación - {selectedUser.name}
                  </CardTitle>
                  <CardDescription>Análisis completo de los ejercicios realizados</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* User Info */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-lg">
                    <div>
                      <Label className="text-sm font-medium text-slate-600">Nombre</Label>
                      <p className="font-semibold">{selectedUser.name}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-600">Edad</Label>
                      <p className="font-semibold">{selectedUser.age} años</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-600">Tipo</Label>
                      <p className="font-semibold">{selectedUser.userType === "child" ? "Niño" : "Adulto"}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-600">Fecha</Label>
                      <p className="font-semibold">{new Date(selectedUser.completedAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-600">Email</Label>
                      <p className="font-semibold">{selectedUser.email}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-slate-600">Teléfono</Label>
                      <p className="font-semibold">{selectedUser.phone}</p>
                    </div>
                  </div>

                  {/* Exercise Results */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Resultados por Ejercicio</h3>

                    {selectedUser.exercises.reading && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Ejercicio de Lectura</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-3 gap-4">
                            <div>
                              <Label>Precisión</Label>
                              <p className="text-xl font-bold">{selectedUser.exercises.reading.accuracy}%</p>
                            </div>
                            <div>
                              <Label>Respuestas Correctas</Label>
                              <p className="text-xl font-bold">
                                {selectedUser.exercises.reading.correctAnswers}/
                                {selectedUser.exercises.reading.totalQuestions}
                              </p>
                            </div>
                            <div>
                              <Label>Tiempo</Label>
                              <p className="text-xl font-bold">
                                {Math.round(selectedUser.exercises.reading.timeSpent)}s
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {selectedUser.exercises.typing && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Ejercicio de Mecanografía</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-4 gap-4">
                            <div>
                              <Label>Precisión</Label>
                              <p className="text-xl font-bold">{selectedUser.exercises.typing.accuracy}%</p>
                            </div>
                            <div>
                              <Label>Palabras/min</Label>
                              <p className="text-xl font-bold">{selectedUser.exercises.typing.wpm}</p>
                            </div>
                            <div>
                              <Label>Palabras Correctas</Label>
                              <p className="text-xl font-bold">{selectedUser.exercises.typing.correctWords}</p>
                            </div>
                            <div>
                              <Label>Errores</Label>
                              <p className="text-xl font-bold">{selectedUser.exercises.typing.errors}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {selectedUser.exercises.wordgame && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Juegos de Palabras</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-3 gap-4">
                            <div>
                              <Label>Precisión</Label>
                              <p className="text-xl font-bold">{selectedUser.exercises.wordgame.accuracy}%</p>
                            </div>
                            <div>
                              <Label>Respuestas Correctas</Label>
                              <p className="text-xl font-bold">
                                {selectedUser.exercises.wordgame.correctAnswers}/
                                {selectedUser.exercises.wordgame.totalQuestions}
                              </p>
                            </div>
                            <div>
                              <Label>Tiempo</Label>
                              <p className="text-xl font-bold">
                                {Math.round(selectedUser.exercises.wordgame.timeSpent)}s
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>

                  {/* Recommendations */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Recomendaciones</h3>
                    <div className="space-y-2">
                      {selectedUser.recommendations.map((rec, index) => (
                        <div key={index} className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                          <Target className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                          <p className="text-sm">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Selecciona un usuario para ver los detalles</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Generar Reporte</CardTitle>
                <CardDescription>
                  Crea reportes clínicos personalizados con la información del paciente seleccionado.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="select-user">Seleccionar Usuario</Label>
                  <select
                    id="select-user"
                    value={selectedUserForReport}
                    onChange={(e) => setSelectedUserForReport(e.target.value)}
                    className="w-full p-2 border rounded-md bg-background"
                  >
                    <option value="">-- Seleccionar un usuario --</option>
                    {results.map((result) => (
                      <option key={result.id} value={result.id}>
                        {result.name} ({result.age} años, {result.userType === "child" ? "Niño" : "Adulto"})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="report-type">Tipo de Reporte</Label>
                    <select
                      id="report-type"
                      value={reportType}
                      onChange={(e) => setReportType(e.target.value)}
                      className="w-full p-2 border rounded-md bg-background"
                    >
                      <option value="general">Resumen General</option>
                      <option value="age">Análisis por Edad</option>
                      <option value="risk">Evaluación de Riesgo</option>
                      <option value="progress">Progreso Temporal</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="date-range">Rango de Fechas</Label>
                    <select
                      id="date-range"
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value)}
                      className="w-full p-2 border rounded-md bg-background"
                    >
                      <option value="week">Última semana</option>
                      <option value="month">Último mes</option>
                      <option value="3months">Últimos 3 meses</option>
                      <option value="all">Todo el tiempo</option>
                    </select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="notes">Notas Adicionales del Especialista</Label>
                  <Textarea
                    id="notes"
                    value={specialistNotes}
                    onChange={(e) => setSpecialistNotes(e.target.value)}
                    placeholder="Agregar observaciones o comentarios para el reporte..."
                    className="min-h-[100px]"
                  />
                </div>

                {reportPreview && (
                  <div className="border rounded-lg p-6 bg-slate-50 space-y-4">
                    <div>
                      <h3 className="font-semibold text-lg mb-1">Vista previa del reporte</h3>
                      <p className="text-sm text-muted-foreground">
                        Esta es una vista previa del contenido que se incluirá en el PDF.
                      </p>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="font-semibold">Paciente: </span>
                        <span className="text-blue-600">
                          {reportPreview.patient.name} ({reportPreview.patient.age} años,{" "}
                          {reportPreview.patient.userType === "child" ? "Niño" : "Adulto"})
                        </span>
                      </div>

                      <div>
                        <span className="font-semibold">Tipo de reporte: </span>
                        <span>
                          {reportType === "general"
                            ? "Resumen General"
                            : reportType === "age"
                              ? "Análisis por Edad"
                              : reportType === "risk"
                                ? "Evaluación de Riesgo"
                                : "Progreso Temporal"}
                        </span>
                      </div>

                      <div>
                        <span className="font-semibold">Rango de fechas: </span>
                        <span>
                          {dateRange === "week"
                            ? "Última semana"
                            : dateRange === "month"
                              ? "Último mes"
                              : dateRange === "3months"
                                ? "Últimos 3 meses"
                                : "Todo el tiempo"}
                        </span>
                      </div>

                      <div>
                        <span className="font-semibold">Nivel de riesgo: </span>
                        <span
                          className={
                            reportPreview.riskLevel === "Alto"
                              ? "text-red-600 font-semibold"
                              : reportPreview.riskLevel === "Medio"
                                ? "text-yellow-600 font-semibold"
                                : "text-green-600 font-semibold"
                          }
                        >
                          {reportPreview.riskLevel}
                        </span>
                      </div>

                      <div>
                        <span className="font-semibold">Puntuación global: </span>
                        <span>{reportPreview.score}%</span>
                      </div>

                      <div>
                        <span className="font-semibold">Notas del especialista:</span>
                        <p className="mt-1 p-3 bg-white rounded border text-muted-foreground italic">
                          {reportPreview.notes}
                        </p>
                      </div>

                      <div>
                        <span className="font-semibold">Recomendaciones:</span>
                        <ul className="mt-2 space-y-1 list-disc list-inside">
                          {reportPreview.recommendations.map((rec, idx) => (
                            <li key={idx}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                <Button
                  disabled={!selectedUserForReport}
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
                  onClick={() => {
                    if (reportPreview) {
                      alert(
                        `Generando reporte PDF para ${reportPreview.patient.name}...\n\nEn producción, esto descargaría un PDF con toda la información mostrada en la vista previa.`,
                      )
                    }
                  }}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Descargar Reporte en PDF
                </Button>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Promedio General</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">
                    {results.length > 0
                      ? Math.round(results.reduce((acc, r) => acc + r.overallScore, 0) / results.length)
                      : 0}
                    %
                  </div>
                  <p className="text-sm text-muted-foreground">Puntuación promedio</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Tasa de Completación</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">
                    {results.length > 0
                      ? Math.round(
                          (results.filter((r) => Object.keys(r.exercises).length === 3).length / results.length) * 100,
                        )
                      : 0}
                    %
                  </div>
                  <p className="text-sm text-muted-foreground">Usuarios que completaron todos los ejercicios</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Tiempo Promedio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-600">15</div>
                  <p className="text-sm text-muted-foreground">Minutos por evaluación</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
// TEST CAMBIO PARA CONFIRMAR GIT