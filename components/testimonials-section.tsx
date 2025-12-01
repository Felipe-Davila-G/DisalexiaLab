"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, Quote } from "lucide-react"

export default function TestimonialsSection() {
  const testimonials = [
    {
      id: 4,
      name: "Roberto Silva",
      role: "Padre de familia",
      image: "/professional-man-smiling.png",
      rating: 4,
      text: "Mi hija se divirtió mucho haciendo los ejercicios, no se sintió evaluada, sino jugando. Los resultados fueron muy útiles.",
      location: "Bogotá, Colombia",
    },
    {
      id: 5,
      name: "Dra. Elena Vega",
      role: "Neuropsicóloga",
      image: "/professional-woman-doctor.png",
      rating: 5,
      text: "Rápida, útil y precisa, una excelente herramienta complementaria para detectar señales tempranas de dislexia.",
      location: "Bogotá, Colombia",
    },
    {
      id: 6,
      name: "Luis Fernández",
      role: "Niño Evaluado",
      image: "/professional-man-confident.jpg",
      rating: 5,
      text: "Esta página es chévere, me ayuda a leer sin trabarme y los juegos son divertidos.",
      location: "Bogotá, Colombia",
    },
  ]

  return (
    <section className="py-16 bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4">
        
        {/* Testimonials Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Lo que dicen nuestros usuarios</h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Personas de todas las edades utilizan DislexiaLab para evaluar su lectura y conocer posibles dificultades
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.id} className="border border-gray-200 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start gap-4 mb-4">
                  <img
                    src={testimonial.image || "/placeholder.svg"}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{testimonial.name}</h3>
                      <Badge variant="outline" className="text-xs">
                        {testimonial.role}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < testimonial.rating ? "text-yellow-400 fill-current" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <Quote className="w-6 h-6 text-blue-200 absolute -top-2 -left-1" />
                  <p className="text-gray-700 text-sm leading-relaxed pl-4 mb-3">{testimonial.text}</p>
                </div>

                <p className="text-xs text-gray-500">{testimonial.location}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mt-16">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">30+</div>
            <p className="text-gray-600 text-sm">Evaluaciones realizadas</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">25%</div>
            <p className="text-gray-600 text-sm">Precisión diagnóstica</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">15</div>
            <p className="text-gray-600 text-sm">Profesionales activos</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">4/5</div>
            <p className="text-gray-600 text-sm">Valoración promedio</p>
          </div>
        </div>
      </div>
    </section>
  )
}