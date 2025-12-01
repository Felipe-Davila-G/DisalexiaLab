import type { Metadata } from "next"

import AdminPageClient from "./_components/AdminPageClient"

export const metadata: Metadata = {
  title: "Panel Admin - DislexiaLab",
  description: "Panel de administración para visualizar resultados de evaluaciones",
}

export default function AdminPage() {
  return <AdminPageClient />
}
