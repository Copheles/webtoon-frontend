import { useEffect } from "react";
import { useBootstrapAuth } from "@/features/auth/auth.hooks";
import { setHydrated } from "@/features/auth/auth.slice";
import { useAppDispatch } from "@/store/hooks";

export function AppBootstrap() {
  const dispatch = useAppDispatch();
  const meQuery = useBootstrapAuth();

  useEffect(() => {
    if (meQuery.isPaused) {
      dispatch(setHydrated(true));
    }
  }, [dispatch, meQuery.isPaused]);

  return null;
}
