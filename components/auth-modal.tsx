"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { X, User, Mail, Phone } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface AuthModalProps {
  userType: "child" | "adult" | null
  onClose: () => void
  onSuccess: () => void
}

export default function AuthModal({ userType, onClose, onSuccess }: AuthModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    age: "",
    parentEmail: "",
    password: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const userData = {
        id: `user_${Date.now()}`,
        name: formData.name,
        age: Number.parseInt(formData.age),
        user_type: userType,
        email: userType === "child" ? formData.parentEmail : formData.email,
        phone: formData.phone,
        created_at: new Date().toISOString(),
      }

      // Save to localStorage for immediate use
      localStorage.setItem("user_session", JSON.stringify(userData))

      const existingUsers = JSON.parse(localStorage.getItem("dislexia_users") || "[]")
      existingUsers.push(userData)
      localStorage.setItem("dislexia_users", JSON.stringify(existingUsers))

      // Also try to save to Supabase in the background (optional)
      try {
        const supabase = createClient()

        // For children, use a simple auto-generated password
        // For adults, use their provided password
        const password =
          userType === "child" ? `child_${Date.now()}_${Math.random().toString(36).substring(7)}` : formData.password

        const email = userType === "child" ? formData.parentEmail : formData.email

        const { data: authData, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name: formData.name,
              age: Number.parseInt(formData.age),
              user_type: userType,
              phone: formData.phone,
            },
            emailRedirectTo: undefined,
          },
        })

        if (!authError && authData.user) {
          // Create profile in database
          const { error: profileError } = await supabase.from("profiles").insert({
            id: authData.user.id,
            name: formData.name,
            age: Number.parseInt(formData.age),
            user_type: userType,
          })

          if (profileError) {
            console.log("[v0] Profile creation error (non-critical):", profileError)
          }
        }
      } catch (dbError) {
        console.log("[v0] Background database save error (non-critical):", dbError)
      }

      onSuccess()
    } catch (error: any) {
      setError(error.message || "Error al registrar usuario")
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="relative">
          <Button variant="ghost" size="sm" className="absolute right-0 top-0" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>

          <div className="text-center">
            <div
              className={`w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center ${
                userType === "child"
                  ? "bg-gradient-to-br from-blue-400 to-blue-600"
                  : "bg-gradient-to-br from-purple-400 to-purple-600"
              }`}
            >
              <User className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl">
              {userType === "child" ? "Registro para Niños" : "Registro para Adultos"}
            </CardTitle>
            <CardDescription>
              {userType === "child"
                ? "Información básica para comenzar los ejercicios"
                : "Datos necesarios para la evaluación profesional"}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre completo</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  id="name"
                  type="text"
                  placeholder="Ingresa tu nombre"
                  className="pl-10"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="age">Edad</Label>
              <Input
                id="age"
                type="number"
                placeholder="Edad en años"
                value={formData.age}
                onChange={(e) => handleInputChange("age", e.target.value)}
                required
                min={userType === "child" ? "5" : "18"}
                max={userType === "child" ? "17" : "100"}
              />
            </div>

            {userType === "child" && (
              <div className="space-y-2">
                <Label htmlFor="parentEmail">Email del padre/tutor</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    id="parentEmail"
                    type="email"
                    placeholder="email@ejemplo.com"
                    className="pl-10"
                    value={formData.parentEmail}
                    onChange={(e) => handleInputChange("parentEmail", e.target.value)}
                    required
                  />
                </div>
                <p className="text-xs text-gray-500">Los resultados se enviarán a este correo</p>
              </div>
            )}

            {userType === "adult" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="tu@email.com"
                      className="pl-10"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono (opcional)</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 234 567 8900"
                      className="pl-10"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Contraseña</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
              </>
            )}

            {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</div>}

            <Button
              type="submit"
              className={`w-full ${
                userType === "child"
                  ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                  : "bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
              } text-white`}
              disabled={isLoading}
            >
              {isLoading ? "Registrando..." : "Comenzar Evaluación"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
