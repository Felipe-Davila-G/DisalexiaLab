"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BookOpen,
  Clock,
  Users,
  Star,
  Play,
  Settings,
  Mail,
  Phone,
  MapPin,
  FileText,
  Shield,
  Heart,
} from "lucide-react"
import AuthModal from "@/components/auth-modal"
import ExerciseSelector from "@/components/exercise-selector"
import TestimonialsSection from "@/components/testimonials-section"

export default function HomePage() {
  const [showAuth, setShowAuth] = useState(false)
  const [showExercises, setShowExercises] = useState(false)
  const [userType, setUserType] = useState<"child" | "adult" | null>(null)

  const handleStart = (type: "child" | "adult") => {
    setUserType(type)
    setShowAuth(true)
  }

  const handleAuthSuccess = () => {
    setShowAuth(false)
    setShowExercises(true)
  }

  if (showExercises) {
    return <ExerciseSelector userType={userType} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-blue-100 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                DislexiaLab
              </h1>
              <p className="text-sm text-gray-600">Detección temprana de dislexia</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open("/admin", "_blank")}
              className="gap-2 text-gray-600 hover:text-gray-900"
            >
              <Settings className="w-4 h-4" />
              Admin
            </Button>
            <nav className="hidden md:flex items-center gap-4">
              <a href="#about" className="text-gray-600 hover:text-gray-900 text-sm">
                Acerca de
              </a>
              <a href="#contact" className="text-gray-600 hover:text-gray-900 text-sm">
                Contacto
              </a>
              <a href="#legal" className="text-gray-600 hover:text-gray-900 text-sm">
                Legal
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center mb-6 bg-blue-600 text-white px-4 py-2 text-sm font-medium shadow-lg rounded-full">
            ✨ Herramienta de evaluación interactiva
          </div>

          <h2 className="text-5xl font-bold text-gray-900 mb-6 text-balance">
            Detecta la dislexia de forma
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              {" "}
              temprana y divertida
            </span>
          </h2>

          <p className="text-xl text-gray-600 mb-12 text-pretty max-w-2xl mx-auto leading-relaxed">
            Ejercicios interactivos diseñados por especialistas para identificar señales de dislexia en niños y adultos
            de manera lúdica y efectiva.
          </p>

          {/* User Type Selection */}
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto mb-12">
            <Card
              className="border-2 border-blue-200 hover:border-blue-400 transition-all duration-300 hover:shadow-lg cursor-pointer group"
              onClick={() => handleStart("child")}
            >
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-blue-700">Para Niños</CardTitle>
                <CardDescription className="text-base">
                  Ejercicios divertidos y coloridos diseñados especialmente para niños
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white gap-2">
                  <Play className="w-4 h-4" />
                  Comenzar Evaluación
                </Button>
              </CardContent>
            </Card>

            <Card
              className="border-2 border-purple-200 hover:border-purple-400 transition-all duration-300 hover:shadow-lg cursor-pointer group"
              onClick={() => handleStart("adult")}
            >
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-purple-700">Para Adultos</CardTitle>
                <CardDescription className="text-base">
                  Evaluación profesional con ejercicios adaptados para adultos
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Button className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white gap-2">
                  <Play className="w-4 h-4" />
                  Comenzar Evaluación
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-xl mx-auto mb-4 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Ejercicios Variados</h3>
              <p className="text-gray-600 text-sm">Lectoescritura, mecanografía y juegos de palabras</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl mx-auto mb-4 flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Tiempo Controlado</h3>
              <p className="text-gray-600 text-sm">Ejercicios con límite de tiempo para evaluación precisa</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-pink-600 rounded-xl mx-auto mb-4 flex items-center justify-center">
                <Star className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Seguimiento</h3>
              <p className="text-gray-600 text-sm">Progreso detallado y recomendaciones personalizadas</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <TestimonialsSection />

      {/* About Section */}
      <section id="about" className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Acerca de DislexiaLab</h2>
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="text-left">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Nuestra Misión</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  DislexiaLab nació con el objetivo de democratizar la detección temprana de la dislexia. Creemos que
                  todos los niños y adultos merecen tener acceso a herramientas de evaluación precisas y accesibles que
                  les permitan entender mejor sus fortalezas y desafíos de aprendizaje.
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center">
                    <Heart className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Impacto Social</h4>
                    <p className="text-gray-600 text-sm">Más de 20 evaluaciones realizadas</p>
                  </div>
                </div>
              </div>
              <div className="text-left">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Nuestro Equipo</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Somos un grupo de estudiantes que busca aportar a la educación mediante una plataforma que facilite la identificación temprana de señales de dislexia. 
                  Creemos en las herramientas accesibles y pensadas para apoyar a niños, jóvenes y adultos
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Respaldo Academico</h4>
                    <p className="text-gray-600 text-sm">Validado por Practica 4</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Contacto</h2>
              <p className="text-gray-600">¿Tienes preguntas? Estamos aquí para ayudarte</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl mx-auto mb-4 flex items-center justify-center">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Email</h3>
                  <p className="text-gray-600 text-sm">soporte.dislexialab@gmail.com</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-xl mx-auto mb-4 flex items-center justify-center">
                    <Phone className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Horario de atención</h3>
                  <p className="text-gray-600 text-sm mb-2"></p>
                  <p className="text-gray-600 text-sm">Lun-Juv 7:00am a 2:00pm</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl mx-auto mb-4 flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Oficina</h3>
                  <p className="text-gray-600 text-sm mb-2">BOGOTÁ, COLOMBIA</p>
                  <p className="text-gray-600 text-sm">UNIVERSIDAD CENTRAL</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Legal Section */}
      <section id="legal" className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Aspectos Legales</h2>
              <p className="text-gray-600">Transparencia y cumplimiento normativo</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Términos y Condiciones
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm mb-4">
                   Al usar DislexiaLab aceptas nuestros términos de uso. Esta plataforma es un proyecto académico desarrollado con fines educativos y
                   funciona como una herramienta de orientación inicial. No reemplaza una valoración profesional realizada por especialistas en aprendizaje.
                  </p>
                 
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Política de Privacidad
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm mb-4">
                    En DislexiaLab manejamos tus datos siguiendo los principios de la Ley 1581 de 2012 de protección de datos personales en Colombia.
                    La información que ingresas se utiliza únicamente para fines académicos 
                    y para mejorar el funcionamiento del proyecto. Tus datos no se comparten con terceros.
                  </p>
                
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="w-5 h-5" />
                    Responsabilidad Social
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm mb-4">
                    Este proyecto busca aportar a la comunidad educativa ofreciendo una herramienta accesible para apoyar 
                    la identificación temprana de posibles dificultades lectoras.
                    Nuestro compromiso es promover el acceso a recursos que beneficien a estudiantes y familias..
                  </p>
                  
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Limitaciones
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm mb-4">
                  DislexiaLab es una herramienta de orientación temprana. No ofrece diagnósticos clínicos ni reemplaza la evaluación realizada por psicólogos, 
                  fonoaudiólogos o profesionales especializados en dificultades de aprendizaje.
                  </p>
                  
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-xl font-bold">DislexiaLab</h3>
            </div>
            <p className="text-gray-400 text-sm mb-4">
              Detección temprana de dislexia
            </p>
            <p className="text-gray-500 text-xs">© 2025 DislexiaLab. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      {showAuth && <AuthModal userType={userType} onClose={() => setShowAuth(false)} onSuccess={handleAuthSuccess} />}
    </div>
  )
}
