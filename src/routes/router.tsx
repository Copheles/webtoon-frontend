import { createBrowserRouter, Navigate, useParams } from "react-router-dom";
import { AppLayout } from "@/app/layouts/app-layout";
import { ReaderLayout } from "@/app/layouts/reader-layout";
import { LoginPage } from "@/features/auth/pages/login-page";
import { RegisterPage } from "@/features/auth/pages/register-page";
import { ProfilePage } from "@/features/profile/pages/profile-page";
import { ChapterReaderPage } from "@/features/reader/pages/chapter-reader-page";
import { WebtoonBrowsePage } from "@/features/webtoons/pages/webtoon-browse-page";
import { WebtoonDetailPage } from "@/features/webtoons/pages/webtoon-detail-page";
import { NotFoundPage } from "@/routes/not-found-page";
import { ProtectedRoute } from "@/routes/protected-route";

function RedirectToWebtoonChapters() {
  const { webtoonId } = useParams<{ webtoonId: string }>();
  return <Navigate to={`/webtoons/${webtoonId}#chapters`} replace />;
}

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
        path: "latest",
        element: <Navigate to="/?sortBy=updatedAt&sortOrder=desc" replace />,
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
        path: "profile",
        element: <ProtectedRoute />,
        children: [
          {
            index: true,
            element: <ProfilePage />,
          },
        ],
      },
      {
        path: "settings",
        element: <Navigate to="/profile" replace />,
      },
      {
        path: "webtoons/:webtoonId",
        element: <WebtoonDetailPage />,
      },
      {
        path: "webtoons/:webtoonId/read",
        element: <RedirectToWebtoonChapters />,
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
  {
    path: "/webtoons/:webtoonId/chapters/:chapterId/read",
    element: <ProtectedRoute />,
    errorElement: <NotFoundPage />,
    children: [
      {
        element: <ReaderLayout />,
        children: [
          {
            index: true,
            element: <ChapterReaderPage />,
          },
        ],
      },
    ],
  },
]);
