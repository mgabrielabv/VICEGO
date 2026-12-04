import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAppStore } from '../shared/stores/appStore'
import { useSessionStore } from '../shared/stores/sessionStore'
import { GoShell } from './shells/GoShell'
import { RidesShell } from './shells/RidesShell'
import { AppSwitchTransition } from './switch/AppSwitchTransition'
import { PageTransition } from './router/PageTransition'
import { ProtectedRoute } from './router/ProtectedRoute'
import { ReloadPrompt } from './ReloadPrompt'

const Styleguide = lazy(() => import('./pages/Styleguide'))
const LoginPage = lazy(() => import('../features/auth/LoginPage'))
const OnboardingPage = lazy(() => import('../features/onboarding/OnboardingPage'))
const ViceHome = lazy(() => import('./pages/ViceHome'))
const ActivityPage = lazy(() => import('./pages/ActivityPage'))
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const AddressesPage = lazy(() => import('./pages/AddressesPage'))
const PaymentsPage = lazy(() => import('./pages/PaymentsPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const OfflinePage = lazy(() => import('./pages/OfflinePage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

const GoHome = lazy(() => import('./pages/vicego/GoHome'))
const GoSearch = lazy(() => import('./pages/vicego/GoSearch'))
const GoRestaurant = lazy(() => import('./pages/vicego/GoRestaurant'))
const GoCart = lazy(() => import('./pages/vicego/GoCart'))
const GoCheckout = lazy(() => import('./pages/vicego/GoCheckout'))
const GoOrder = lazy(() => import('./pages/vicego/GoOrder'))
const GoOrders = lazy(() => import('./pages/vicego/GoOrders'))

const RidesHome = lazy(() => import('./pages/vicerides/RidesHome'))
const RidesTrip = lazy(() => import('./pages/vicerides/RidesTrip'))
const RidesHistory = lazy(() => import('./pages/vicerides/RidesHistory'))

/** Lightweight route fallback: a thin progress line instead of a splash animation. */
function RouteFallback() {
  return (
    <div className="min-h-[60vh] w-full" role="status" aria-label="Cargando contenido">
      <div className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-app-elevated">
        <div className="h-full w-1/3 animate-[vice-progress_1.1s_ease-in-out_infinite] rounded-full bg-app-accent" />
      </div>
    </div>
  )
}

type LocationState = { from?: { pathname?: string; search?: string } } | null

function deepLinkFrom(state: unknown) {
  const from = (state as LocationState)?.from
  if (!from?.pathname || from.pathname.startsWith('/auth')) return null
  return `${from.pathname}${from.search ?? ''}`
}

/** The VICE home is the single entry point into the ecosystem. */
function ViceRoot() {
  const onboardingDone = useAppStore((s) => s.onboardingDone)
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated)
  if (!onboardingDone) return <Navigate to="/onboarding" replace />
  if (!isAuthenticated) return <Navigate to="/auth" replace />
  return <ViceHome />
}

function SharedShell() {
  const lastProduct = useAppStore((s) => s.lastProduct)
  return lastProduct === 'rides' ? <RidesShell forceDark /> : <GoShell />
}

function AuthGate({ children }: { children: JSX.Element }) {
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated)
  const onboardingDone = useAppStore((s) => s.onboardingDone)
  const location = useLocation()
  if (!isAuthenticated) return children
  if (!onboardingDone) return <Navigate to="/onboarding" replace />
  return <Navigate to={deepLinkFrom(location.state) ?? '/'} replace />
}

function OnboardingGate({ children }: { children: JSX.Element }) {
  const onboardingDone = useAppStore((s) => s.onboardingDone)
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated)
  if (onboardingDone) {
    if (!isAuthenticated) return <Navigate to="/auth" replace />
    return <Navigate to="/" replace />
  }
  return children
}

function Routed() {
  const location = useLocation()
  const content = (
    <Suspense fallback={<RouteFallback />}>
      <Routes location={location}>
        <Route
          path="/"
          element={
            <PageTransition>
              <ViceRoot />
            </PageTransition>
          }
        />
        <Route
          path="/onboarding"
          element={
            <PageTransition>
              <OnboardingGate>
                <OnboardingPage />
              </OnboardingGate>
            </PageTransition>
          }
        />
        <Route
          path="/auth"
          element={
            <PageTransition>
              <AuthGate>
                <LoginPage />
              </AuthGate>
            </PageTransition>
          }
        />
        <Route
          path="/styleguide"
          element={
            <PageTransition>
              <Styleguide />
            </PageTransition>
          }
        />
        <Route
          path="/offline"
          element={
            <PageTransition>
              <OfflinePage />
            </PageTransition>
          }
        />

        <Route element={<ProtectedRoute />}>
          <Route path="/go" element={<GoShell />}>
            <Route
              index
              element={
                <PageTransition>
                  <GoHome />
                </PageTransition>
              }
            />
            <Route
              path="search"
              element={
                <PageTransition>
                  <GoSearch />
                </PageTransition>
              }
            />
            <Route
              path="restaurant/:id"
              element={
                <PageTransition>
                  <GoRestaurant />
                </PageTransition>
              }
            />
            <Route
              path="cart"
              element={
                <PageTransition>
                  <GoCart />
                </PageTransition>
              }
            />
            <Route
              path="checkout"
              element={
                <PageTransition>
                  <GoCheckout />
                </PageTransition>
              }
            />
            <Route
              path="order/:id"
              element={
                <PageTransition>
                  <GoOrder />
                </PageTransition>
              }
            />
            <Route
              path="orders"
              element={
                <PageTransition>
                  <GoOrders />
                </PageTransition>
              }
            />
          </Route>

          <Route path="/rides" element={<RidesShell forceDark />}>
            <Route
              index
              element={
                <PageTransition>
                  <RidesHome />
                </PageTransition>
              }
            />
            <Route
              path="trip/:id"
              element={
                <PageTransition>
                  <RidesTrip />
                </PageTransition>
              }
            />
            <Route
              path="history"
              element={
                <PageTransition>
                  <RidesHistory />
                </PageTransition>
              }
            />
          </Route>

          {/* Shared (cuenta única) - se muestra con el shell de la app desde la que se abrieron */}
          <Route element={<SharedShell />}>
            <Route
              path="/activity"
              element={
                <PageTransition>
                  <ActivityPage />
                </PageTransition>
              }
            />
            <Route
              path="/notifications"
              element={
                <PageTransition>
                  <NotificationsPage />
                </PageTransition>
              }
            />
            <Route
              path="/profile"
              element={
                <PageTransition>
                  <ProfilePage />
                </PageTransition>
              }
            />
            <Route
              path="/profile/addresses"
              element={
                <PageTransition>
                  <AddressesPage />
                </PageTransition>
              }
            />
            <Route
              path="/profile/payments"
              element={
                <PageTransition>
                  <PaymentsPage />
                </PageTransition>
              }
            />
            <Route
              path="/profile/settings"
              element={
                <PageTransition>
                  <SettingsPage />
                </PageTransition>
              }
            />
          </Route>
        </Route>

        <Route
          path="*"
          element={
            <PageTransition>
              <NotFoundPage />
            </PageTransition>
          }
        />
      </Routes>
    </Suspense>
  )
  return <AppSwitchTransition>{content}</AppSwitchTransition>
}

export default function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routed />
      <ReloadPrompt />
    </BrowserRouter>
  )
}
