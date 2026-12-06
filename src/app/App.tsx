import "../styles/fonts.css";
import { useEffect, useRef, useState } from "react";
import { TruckSelectorMap, type BookingPreset } from "./components/TruckSelectorMap";
import BottomNav from "./components/BottomNav";
import type { NavScreen } from "./components/BottomNav";
import HomeScreen from "./components/HomeScreen";
import HomeSheet from "./components/HomeSheet";
import ActivityScreen from "./components/ActivityScreen";
import InsightsScreen from "./components/InsightsScreen";
import ProfileScreen from "./components/ProfileScreen";
import OrderDetailsScreen from "./components/OrderDetailsScreen";
import MobileOnlyGate from "./components/MobileOnlyGate";
import TransitionHost, { type TransitionKind } from "./components/TransitionHost";
import OnboardingFlow from "./components/onboarding/OnboardingFlow";
import AddEmailModal from "./components/onboarding/AddEmailModal";
import { useIsMobileViewport } from "./hooks/useIsMobileViewport";
import { useAuth } from "./lib/AuthContext";

export default function App() {
  const [screen, setScreen] = useState<NavScreen | "booking" | "order-details">("home");
  // The four tabs are one view (switching tabs is instant, like iOS). Order details is pushed on top of
  // them, and the booking flow rises from the bottom as a full-screen sheet.
  const view = screen === "booking" ? "booking" : screen === "order-details" ? "order-details" : "tabs";
  const prevView = useRef(view);
  let kind: TransitionKind = "none";
  if (view !== prevView.current) kind = view === "booking" ? "modal" : prevView.current === "booking" ? "dismiss" : view === "order-details" ? "push" : "pop";
  useEffect(() => {
    prevView.current = view;
  }, [view]);
  const [showEmailPrompt, setShowEmailPrompt] = useState(false);
  const [emailPromptDismissed, setEmailPromptDismissed] = useState(false);
  const isMobileViewport = useIsMobileViewport();
  const { user, isGuest, updateEmail } = useAuth();

  // Individual signups skip email entirely - the one time it's actually
  // needed is the first real action, booking a truck, not before. Once
  // they've seen the prompt (added it or skipped it) it doesn't nag again
  // for the rest of the session.
  const needsEmailPrompt = user?.type === "individual" && !user.email && !emailPromptDismissed;

  const [bookingPreset, setBookingPreset] = useState<BookingPreset | undefined>(undefined);
  const handleStartBooking = (preset?: BookingPreset) => {
    setBookingPreset(preset);
    if (needsEmailPrompt) {
      setShowEmailPrompt(true);
      return;
    }
    setScreen("booking");
  };
  const handleNavigate = (s: NavScreen) => setScreen(s);

  if (!isMobileViewport) {
    return <MobileOnlyGate />;
  }

  // Nothing else in this app is reachable until signup completes or they
  // continue as a guest - it's the starting point, not a screen you can
  // navigate past. A guest gets the full app; they're only asked to
  // register once their booking is ready to confirm (see TruckSelectorMap).
  if (!user && !isGuest) {
    return <OnboardingFlow />;
  }

  return (
    <TransitionHost viewKey={view} kind={kind}>
    <div className="min-h-screen w-full relative" style={{ backgroundColor: "#F5F5F3" }}>
      {/* Screens */}
      {screen === "home" && (
        <HomeSheet>
          <HomeScreen
            onStartBooking={handleStartBooking}
            onViewActivity={() => setScreen("activity")}
            onOpenOrder={() => setScreen("order-details")}
          />
        </HomeSheet>
      )}
      {screen === "order-details" && (
        <OrderDetailsScreen onBack={() => setScreen("home")} />
      )}
      {screen === "activity" && <ActivityScreen />}
      {screen === "insights" && <InsightsScreen />}
      {screen === "profile" && <ProfileScreen />}
      {screen === "booking" && (
        <TruckSelectorMap onBack={() => setScreen("home")} preset={bookingPreset} />
      )}

      {/* Bottom tab bar - hidden during booking and the full-screen order details drill-in */}
      {screen !== "booking" && screen !== "order-details" && (
        <BottomNav activeScreen={screen} onNavigate={handleNavigate} />
      )}

      {showEmailPrompt && (
        <AddEmailModal
          onSave={(email) => {
            updateEmail(email);
            setShowEmailPrompt(false);
            setEmailPromptDismissed(true);
            setScreen("booking");
          }}
          onSkip={() => {
            setShowEmailPrompt(false);
            setEmailPromptDismissed(true);
            setScreen("booking");
          }}
        />
      )}
    </div>
    </TransitionHost>
  );
}