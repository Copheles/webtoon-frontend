import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "@/app/layouts/app-layout";
import { LoginPage } from "@/features/auth/pages/login-page";
import { RegisterPage } from "@/features/auth/pages/register-page";
import { ChapterListPage } from "@/features/reader/pages/chapter-list-page";
import { ChapterReaderPage } from "@/features/reader/pages/chapter-reader-page";
import { WebtoonBrowsePage } from "@/features/webtoons/pages/webtoon-browse-page";
import { WebtoonDetailPage } from "@/features/webtoons/pages/webtoon-detail-page";
import { NotFoundPage } from "@/routes/not-found-page";
import { ProtectedRoute } from "@/routes/protected-route";

export const appRouter = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    errorElement: <NotFoundPage />,
    children: [
      {
        index: true,
        element: <WebtoonBrowsePage />,
      },
      {
        path: "login",
        element: <LoginPage />,
      },
      {
        path: "register",
        element: <RegisterPage />,
      },
      {
        path: "webtoons/:webtoonId",
        element: <WebtoonDetailPage />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "webtoons/:webtoonId/read",
            element: <ChapterListPage />,
          },
          {
            path: "webtoons/:webtoonId/chapters/:chapterId/read",
            element: <ChapterReaderPage />,
          },
        ],
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);
