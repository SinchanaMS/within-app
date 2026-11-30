import { createBrowserRouter } from "react-router-dom";
import Today from "@/pages/Today";

export const router = createBrowserRouter([
    {
        path: '/',
        element: <Today />
    }
])