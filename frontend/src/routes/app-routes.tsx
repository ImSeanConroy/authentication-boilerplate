import { Route, Routes } from "react-router-dom"
import {
  authenticationRoutePaths,
  protectedRoutePaths,
} from "@/routes/common/routes"
import BaseLayout from "@/layout/base-layout"
// import ProtectedRoute from "@/routes/protected-route";
// import AuthRoute from "@/routes/auth-route";

// import NotFoundPage from "@/pages/not-found-page";

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<BaseLayout />}>
        {authenticationRoutePaths.map((route) => (
          <Route key={route.path} path={route.path} element={route.element} />
        ))}
        {protectedRoutePaths.map((route) => (
          <Route key={route.path} path={route.path} element={route.element} />
        ))}
      </Route>
    </Routes>
  )
}

export default AppRoutes
