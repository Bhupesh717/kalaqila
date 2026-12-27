"use client";

import React, {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { BrandLoader } from "@/components/ui/brand-loader";

type LoaderContextType = {
  isLoading: boolean;
  showLoader: (message?: string) => void;
  hideLoader: () => void;
  withLoading: <T>(promise: Promise<T>, message?: string) => Promise<T>;
};

const LoaderContext = createContext<LoaderContextType>({
  isLoading: false,
  showLoader: () => { },
  hideLoader: () => { },
  withLoading: (p) => p,
});

export const useGlobalLoader = () => useContext(LoaderContext);

function RouteTransitionWatcher({
  onRouteChange,
}: {
  onRouteChange: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const previousPathRef = useRef<string | null>(null);

  useEffect(() => {
    const currentUrl = `${pathname}?${searchParams?.toString() ?? ""}`;
    if (previousPathRef.current && previousPathRef.current !== currentUrl) {
      previousPathRef.current = currentUrl;
      onRouteChange();
      return;
    }
    previousPathRef.current = currentUrl;
  }, [pathname, searchParams, onRouteChange]);

  return null;
}

export function GlobalLoaderProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Initial site visit preloader state
  const [initialLoading, setInitialLoading] = useState(true);
  const [fadeInitial, setFadeInitial] = useState(false);

  // Manual or API loading state
  const [manualLoading, setManualLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("Preparing your experience...");

  // Top progress bar during route transitions
  const [routeTransitioning, setRouteTransitioning] = useState(false);

  const activeRequestsRef = useRef(0);
  const routeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 1. Initial Page Load Experience
  useEffect(() => {
    // Graceful brief splash screen so fonts and styles are loaded
    const fadeTimer = setTimeout(() => {
      setFadeInitial(true);
    }, 450);

    const removeTimer = setTimeout(() => {
      setInitialLoading(false);
    }, 850);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  // 2. Next.js Route Navigation Detection (isolated in Suspense so SSR renders {children})
  const handleRouteChange = useCallback(() => {
    setRouteTransitioning(true);
    if (routeTimerRef.current) clearTimeout(routeTimerRef.current);
    routeTimerRef.current = setTimeout(() => {
      setRouteTransitioning(false);
    }, 500);
  }, []);

  useEffect(() => {
    return () => {
      if (routeTimerRef.current) clearTimeout(routeTimerRef.current);
    };
  }, []);

  // 3. Global window.fetch Auto-Interceptor for API calls
  useEffect(() => {
    if (typeof window === "undefined") return;

    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const url = typeof args[0] === "string" ? args[0] : args[0] instanceof Request ? args[0].url : "";
      const isApiCall = url.includes("/api/") || url.includes(":8000");

      if (isApiCall) {
        activeRequestsRef.current += 1;
        // If an API call takes longer than 150ms, activate subtle loading state
        const delayTimer = setTimeout(() => {
          if (activeRequestsRef.current > 0) {
            setRouteTransitioning(true);
          }
        }, 150);

        try {
          const res = await originalFetch(...args);
          return res;
        } finally {
          clearTimeout(delayTimer);
          activeRequestsRef.current = Math.max(0, activeRequestsRef.current - 1);
          if (activeRequestsRef.current === 0) {
            setRouteTransitioning(false);
          }
        }
      }

      return originalFetch(...args);
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  // 4. Custom Event Listener (kalaqila:loader)
  useEffect(() => {
    function handleLoaderEvent(event: Event) {
      const custom = event as CustomEvent<{ active: boolean; message?: string }>;
      if (custom.detail) {
        setManualLoading(Boolean(custom.detail.active));
        if (custom.detail.message) {
          setLoadingText(custom.detail.message);
        }
      }
    }

    window.addEventListener("kalaqila:loader", handleLoaderEvent);
    return () => {
      window.removeEventListener("kalaqila:loader", handleLoaderEvent);
    };
  }, []);

  const showLoader = useCallback((message?: string) => {
    if (message) setLoadingText(message);
    setManualLoading(true);
  }, []);

  const hideLoader = useCallback(() => {
    setManualLoading(false);
  }, []);

  const withLoading = useCallback(
    async <T,>(promise: Promise<T>, message?: string): Promise<T> => {
      showLoader(message);
      try {
        return await promise;
      } finally {
        hideLoader();
      }
    },
    [showLoader, hideLoader]
  );

  const contextValue = useMemo(
    () => ({
      isLoading: initialLoading || manualLoading,
      showLoader,
      hideLoader,
      withLoading,
    }),
    [initialLoading, manualLoading, showLoader, hideLoader, withLoading],
  );

  return (
    <LoaderContext.Provider value={contextValue}>
      <Suspense fallback={null}>
        <RouteTransitionWatcher onRouteChange={handleRouteChange} />
      </Suspense>
      {/* Top route & API progress bar */}
      {routeTransitioning && (
        <div
          role="progressbar"
          aria-label="Page loading"
          className="fixed top-0 inset-x-0 z-[99999] h-[3px] bg-border overflow-hidden"
        >
          <div
            className="h-full bg-gradient-to-r from-accent via-yellow-500 to-accent animate-pulse"
            style={{
              animation: "topBarSlide 1.2s ease-in-out infinite",
            }}
          />
          <style jsx>{`
            @keyframes topBarSlide {
              0% {
                transform: translateX(-100%);
              }
              50% {
                transform: translateX(40%);
              }
              100% {
                transform: translateX(100%);
              }
            }
          `}</style>
        </div>
      )}

      {/* Fullscreen Initial Preloader with smooth fade-out */}
      {initialLoading && (
        <div
          className={`fixed inset-0 z-[99999] transition-opacity duration-400 ease-out ${fadeInitial ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
        >
          <BrandLoader fullscreen text="Kala Qila" subtext="Welcome to Kala Qila" />
        </div>
      )}

      {/* Manual Fullscreen Loader */}
      {manualLoading && !initialLoading && (
        <BrandLoader fullscreen text="Kala Qila" subtext={loadingText} />
      )}

      {children}
    </LoaderContext.Provider>
  );
}
