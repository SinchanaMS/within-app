import { createBrowserRouter } from "react-router-dom"
import Today from "@/pages/Today"
import Onboarding from "@/pages/Onboarding"
import Periods from "@/pages/Periods"
import CheckIn from "@/pages/CheckIn"
import CheckInHistory from "@/pages/CheckInHistory"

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
  {
    path: "/checkin",
    element: <CheckIn />,
  },
  {
    path: "checkin/history",
    element: <CheckInHistory />
  }
])
