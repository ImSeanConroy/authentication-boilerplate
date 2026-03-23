import { Sonner } from "@/components/ui/sonner"
import AppRoutes from "./routes/app-routes"

export function App() {
  return (
    <>
      <AppRoutes />
      <Sonner richColors position="top-right" />
    </>
  )
}

export default App
