import { createBrowserRouter } from "react-router-dom"
import Today from "@/pages/Today"
import Onboarding from "@/pages/Onboarding"
import Periods from "@/pages/Periods"

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Today />,
  },
  {
    path: "/onboarding",
    element: <Onboarding />,
  },
  {
    path: "/periods",
    element: <Periods />,
  },
])
