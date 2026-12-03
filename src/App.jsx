import { createBrowserRouter, RouterProvider, useOutletContext } from "react-router";
import { Analytics } from "@vercel/analytics/react";
import { LanguageProvider } from "./i18n/LanguageProvider";
import Layout from "./routes/Layout";
import HomePage from "./routes/HomePage";
import ProjectPage from "./routes/ProjectPage";

function Home() {
    const ctx = useOutletContext();
    return <HomePage {...ctx} />;
}
function Project() {
    const { muted } = useOutletContext();
    return <ProjectPage muted={muted} />;
}

const router = createBrowserRouter([
    {
        path: "/",
        element: <Layout />,
        children: [
            { index: true, element: <Home /> },
            { path: "projects/:slug", element: <Project /> },
            { path: "*", element: <Project /> },
        ],
    },
]);

export default function App() {
    return (
        <LanguageProvider>
            <RouterProvider router={router} />
            {/* Vercel Web Analytics — mounted once at the root; SPA route changes are tracked automatically. */}
            <Analytics />
        </LanguageProvider>
    );
}
