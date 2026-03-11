import { useEffect } from "react";
import { useBootstrapAuth } from "@/features/auth/auth.hooks";
import { setHydrated } from "@/features/auth/auth.slice";
import { useAppDispatch } from "@/store/hooks";

export function AppBootstrap() {
  const dispatch = useAppDispatch();
  const profileQuery = useBootstrapAuth();

  useEffect(() => {
    if (profileQuery.isPaused) {
      dispatch(setHydrated(true));
    }
  }, [dispatch, profileQuery.isPaused]);

  return null;
}
