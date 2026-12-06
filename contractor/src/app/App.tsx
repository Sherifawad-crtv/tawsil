import "../styles/fonts.css";
import { useEffect, useRef, useState } from "react";
import { Routes, Route, Navigate, useLocation, useNavigationType } from "react-router";
import { DataStoreProvider } from "./lib/store";
import { useIsMobileViewport } from "./hooks/useIsMobileViewport";
import MobileOnlyGate from "./components/MobileOnlyGate";
import TabLayout from "./layout/TabLayout";
import TransitionHost, { type TransitionKind } from "./components/TransitionHost";
import WelcomeScreen from "./components/WelcomeScreen";
import IntroWalkthrough from "./components/IntroWalkthrough";
import ContractorSignup from "./components/signup/ContractorSignup";
import { INTRO_STEPS } from "./components/introSteps";
import { hasSeenIntro, markIntroSeen } from "./lib/introSeen";
import { hasChosenRole, markRoleChosen, resetRole } from "./lib/role";
import { loadAccount, saveAccount } from "./lib/account";

import HomeScreen from "./screens/home/HomeScreen";
import ActiveTripsList from "./screens/home/ActiveTripsList";
import NeedsDispatchList from "./screens/home/NeedsDispatchList";
import OrderDetails from "./screens/orders/OrderDetails";
import OrdersList from "./screens/orders/OrdersList";
import TrucksList from "./screens/trucks/TrucksList";
import TruckForm from "./screens/trucks/TruckForm";
import DriversList from "./screens/drivers/DriversList";
import DriverForm from "./screens/drivers/DriverForm";
import HistoryList from "./screens/history/HistoryList";
import AccountList from "./screens/account/AccountList";
import ProfileSettings from "./screens/account/ProfileSettings";
import LanguageSettings from "./screens/account/LanguageSettings";

/** The tab roots swap instantly; every other screen is pushed on top of the one before it, and popped off when going back. */
const TAB_ROOTS = ["/home", "/orders", "/trucks", "/drivers", "/history"];
const isRoot = (path: string) => TAB_ROOTS.includes(path);

function AppRoutes() {
  const location = useLocation();
  const navType = useNavigationType();
  const prevPath = useRef(location.pathname);
  const bothRoots = isRoot(prevPath.current) && isRoot(location.pathname);
  // Every tab root shares one view, so switching tabs never remounts the tab bar.
  const viewKey = isRoot(location.pathname) ? "tabs" : location.key;
  let kind: TransitionKind = "none";
  if (location.pathname !== prevPath.current && !bothRoots) kind = navType === "POP" ? "pop" : navType === "REPLACE" ? "none" : "push";
  useEffect(() => {
    prevPath.current = location.pathname;
  }, [location.pathname]);

  return (
    <TransitionHost viewKey={viewKey} kind={kind}>
      <Routes location={location}>
        <Route element={<TabLayout />}>
          <Route path="/home" element={<HomeScreen />} />
          <Route path="/orders" element={<OrdersList />} />
          <Route path="/trucks" element={<TrucksList />} />
          <Route path="/drivers" element={<DriversList />} />
          <Route path="/history" element={<HistoryList />} />
        </Route>

        <Route path="/home/active" element={<ActiveTripsList />} />
        <Route path="/home/dispatch" element={<NeedsDispatchList />} />
        <Route path="/orders/:orderId" element={<OrderDetails />} />

        <Route path="/trucks/new" element={<TruckForm mode="create" />} />
        <Route path="/trucks/:truckId" element={<TruckForm mode="edit" />} />

        <Route path="/drivers/new" element={<DriverForm mode="create" />} />
        <Route path="/drivers/:driverId" element={<DriverForm mode="edit" />} />

        <Route path="/account" element={<AccountList />} />
        <Route path="/account/profile" element={<ProfileSettings />} />
        <Route path="/account/language" element={<LanguageSettings />} />

        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </TransitionHost>
  );
}

export default function App() {
  const isMobileViewport = useIsMobileViewport();
  const [roleChosen, setRoleChosen] = useState(hasChosenRole);
  const [introSeen, setIntroSeen] = useState(hasSeenIntro);
  const [account, setAccount] = useState(loadAccount);

  if (!isMobileViewport) {
    return <MobileOnlyGate />;
  }

  // First launch only: who are you (contractor or driver), then the three-step intro, then the app.
  if (!roleChosen) {
    return (
      <WelcomeScreen
        onContinue={() => {
          markRoleChosen();
          setRoleChosen(true);
        }}
      />
    );
  }


  if (!introSeen) {
    return (
      <IntroWalkthrough
        steps={INTRO_STEPS}
        onDone={() => {
          markIntroSeen();
          setIntroSeen(true);
        }}
      />
    );
  }

  // Then the signup. Going back from its first step returns to the welcome screen.
  if (!account) {
    return (
      <ContractorSignup
        onBack={() => {
          resetRole();
          setRoleChosen(false);
        }}
        onComplete={(profile) => {
          saveAccount(profile);
          setAccount(profile);
        }}
      />
    );
  }

  return (
    <DataStoreProvider>
      <AppRoutes />
    </DataStoreProvider>
  );
}
