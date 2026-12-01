import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { LanguageProvider } from "../context/LanguageContext";
import { Toaster } from "../components/ui/sonner";
import { FullSiteLoader } from "../components/FullSiteLoader";
import { LoginModal } from "../components/LoginModal";
import { ChatBot } from "../components/ChatBot";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F9F8F6] px-4">
      <div className="max-w-md text-center space-y-4">
        <span className="inline-block px-3 py-1 rounded-full bg-[#1B4332]/10 text-[#1B4332] text-xs font-bold uppercase tracking-widest">
          404 · Not Found
        </span>
        <h1 className="text-7xl font-bold text-[#1B4332] font-editorial">404</h1>
        <h2 className="text-xl font-bold text-stone-900">Page not found</h2>
        <p className="text-sm text-stone-600">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143326]"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F9F8F6] px-4">
      <div className="max-w-md text-center space-y-4">
        <h1 className="text-2xl font-bold tracking-tight text-stone-950 font-editorial">
          This page didn't load
        </h1>
        <p className="text-sm text-stone-600">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-xl bg-[#1B4332] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143326]"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-[#E5E1D8] bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 transition-colors hover:bg-stone-100"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "CivicSolve मध्य प्रदेश — जन समस्या समाधान मंच" },
      {
        name: "description",
        content:
          "मध्य प्रदेश के गाँवों व शहरों की समस्याओं को सीधे कॉलेज व शासन से जोड़कर समाधान निकालने का मंच।",
      },
      { name: "author", content: "Government of Madhya Pradesh" },
      { property: "og:title", content: "CivicSolve मध्य प्रदेश — जन समस्या समाधान मंच" },
      {
        property: "og:description",
        content:
          "मध्य प्रदेश के गाँवों व शहरों की समस्याओं को सीधे कॉलेज व शासन से जोड़कर समाधान निकालने का मंच।",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&family=Oswald:wght@500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap",
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="hi">
      <head>
        <HeadContent />
      </head>
      <body className="bg-[#F9F8F6] text-stone-900">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function GlobalLoginModal() {
  const { isLoginModalOpen, closeLoginModal } = useAuth();
  return <LoginModal isOpen={isLoginModalOpen} onClose={closeLoginModal} />;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LanguageProvider>
          <FullSiteLoader />
          <GlobalLoginModal />
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
          <Toaster />
          <ChatBot />
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
