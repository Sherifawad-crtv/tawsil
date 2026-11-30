import { useState } from "react";
import ChevronRightRounded from "./icons/ChevronRightRounded";
import ScreenShell from "./ScreenShell";
import MapBackdrop from "./MapBackdrop";
import contractorArt from "../../assets/welcome-contractor.webp";
import driverArt from "../../assets/welcome-driver.webp";
import { THIS_ROLE, ROLE_LABEL, appUrlFor, type Role } from "../lib/role";

const CARDS: { role: Role; title: string; subtitle: string; art: string }[] = [
  { role: "contractor", title: "I'm a Contractor", subtitle: "Fleet, orders & dispatch", art: contractorArt },
  { role: "driver", title: "I'm a Driver", subtitle: "Trips, files & proof", art: driverArt },
];

/**
 * First screen, like the client app's: who are you? Contractor and driver are two apps, so
 * picking this app's role carries on here, and picking the other one sends the person to that app.
 */
export default function WelcomeScreen({ onContinue }: { onContinue: () => void }) {
  const [notice, setNotice] = useState<string | null>(null);

  function pick(role: Role) {
    if (role === THIS_ROLE) {
      onContinue();
      return;
    }
    const url = appUrlFor(role);
    if (url) window.location.assign(url);
    else setNotice(`The ${ROLE_LABEL[role]} app isn't linked yet.`);
  }

  return (
    <ScreenShell background={<MapBackdrop />} fixedHeight>
      <div className="flex-1 flex flex-col justify-center" style={{ paddingBottom: "40px" }}>
        <div className="mb-8">
          <h1 style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: "30px", color: "#040033", lineHeight: "1.15" }}>Welcome to Tawsil</h1>
          <p style={{ fontFamily: "'Courier Prime', monospace", fontSize: "13px", color: "#626A76", marginTop: "8px" }}>Tell us who you are, and we'll set you up.</p>
        </div>

        <div className="flex flex-col gap-3">
          {CARDS.map((c) => (
            <button
              key={c.role}
              onClick={() => pick(c.role)}
              className="w-full rounded-[22px] p-5 flex items-center gap-4 cursor-pointer active:scale-[0.98] transition-transform text-left"
              style={{ backgroundColor: "white", border: "1px solid #E8E8E5" }}
            >
              <div className="w-16 h-16 flex items-center justify-center flex-shrink-0">
                <img src={c.art} alt="" draggable={false} className="max-w-full max-h-full object-contain" />
              </div>
              <div className="flex-1 min-w-0">
                <span style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: "16px", color: "#040033" }}>{c.title}</span>
                <p className="whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontFamily: "'Courier Prime', monospace", fontSize: "12px", color: "#626A76", marginTop: "4px" }}>
                  {c.subtitle}
                </p>
              </div>
              <ChevronRightRounded sx={{ fontSize: 22, color: "#626A76" }} />
            </button>
          ))}
        </div>

        <p
          role="status"
          className="text-center"
          style={{ fontFamily: "'Courier Prime', monospace", fontSize: "12px", color: "#B45309", marginTop: "16px", minHeight: "18px", opacity: notice ? 1 : 0, transition: "opacity 0.25s ease" }}
        >
          {notice ?? " "}
        </p>
      </div>
    </ScreenShell>
  );
}
