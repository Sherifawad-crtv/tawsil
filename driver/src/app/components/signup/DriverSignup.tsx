import { useState } from "react";
import { haptic } from "../../lib/haptics";
import ScreenShell from "../ScreenShell";
import AuthTextField from "./AuthTextField";
import OtpInput from "./OtpInput";
import FileUploadRow from "./FileUploadRow";
import ReviewRow from "./ReviewRow";
import { StepDots, BackButton, StepHeader, PrimaryButton, GhostButton, CTAFooter, CTA_FOOTER_CLEARANCE } from "./StepChrome";
import { formatDate } from "../../lib/format";
import type { DriverProfile } from "../../lib/types";

const TOTAL_STEPS = 6;
const MOCK_OTP = "123456";
const emailOk = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim());
const today = () => new Date().toISOString().slice(0, 10);

interface FormState {
  phone: string;
  fullName: string;
  email: string;
  contractorName: string;
  licenseNumber: string;
  licenseExpiry: string;
  licenseFile: string;
  nationalIdFile: string;
}

/**
 * Driver signup, built like the client's signups and collecting what the back office keeps
 * for every driver: contact details, the license and its expiry, the license and national ID
 * files, and the contractor the driver works for.
 */
export default function DriverSignup({ onBack, onComplete }: { onBack: () => void; onComplete: (profile: DriverProfile) => void }) {
  const [step, setStep] = useState(1);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [form, setForm] = useState<FormState>({
    phone: "",
    fullName: "",
    email: "",
    contractorName: "",
    licenseNumber: "",
    licenseExpiry: "",
    licenseFile: "",
    nationalIdFile: "",
  });
  const set = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));

  function backOrExit() {
    if (step > 1) setStep(step - 1);
    else onBack();
  }

  function sendCode() {
    setCode("");
    setCodeError("");
    setStep(2);
  }

  function verifyCode() {
    // No SMS backend in this app - the "sent" code is a fixed constant, as in the client app.
    if (code !== MOCK_OTP) {
      setCodeError(`That code didn't match - try ${MOCK_OTP} (this is a demo, no SMS is actually sent).`);
      haptic("error");
      return;
    }
    setCodeError("");
    haptic("success");
    setStep(3);
  }

  function finish() {
    haptic("success");
    onComplete({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      licenseNumber: form.licenseNumber.trim(),
      licenseExpiry: form.licenseExpiry,
      licenseValid: form.licenseExpiry >= today(),
      contractorName: form.contractorName.trim(),
    });
  }

  const emailError = form.email && !emailOk(form.email) ? "That doesn't look like an email address." : undefined;
  const expired = form.licenseExpiry !== "" && form.licenseExpiry < today();
  const expiryError = expired ? "That license has expired." : undefined;

  const canStep3 = form.fullName.trim().length > 1 && emailOk(form.email) && form.contractorName.trim().length > 1;
  const canStep4 = form.licenseNumber.trim().length > 3 && form.licenseExpiry !== "" && !expired;

  return (
    <ScreenShell>
      <div className="pt-2 flex-shrink-0">
        <BackButton onClick={backOrExit} />
        <StepDots step={step} total={TOTAL_STEPS} />
      </div>

      <div className="flex-1 flex flex-col" style={{ paddingBottom: CTA_FOOTER_CLEARANCE }}>
        {step === 1 && (
          <>
            <StepHeader title="What's your number?" subtitle="We'll text you a code to verify it's you." />
            <div className="flex flex-col gap-4 flex-1">
              <AuthTextField label="Mobile number" type="tel" inputMode="tel" autoFocus placeholder="+20 102 445 8891" value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
            </div>
            <CTAFooter>
              <PrimaryButton label="Send Code" onClick={sendCode} disabled={form.phone.trim().length < 6} />
            </CTAFooter>
          </>
        )}

        {step === 2 && (
          <>
            <StepHeader title="Enter the code" subtitle={`We sent a 6-digit code to ${form.phone}.`} />
            <div className="flex flex-col gap-4 flex-1">
              <OtpInput value={code} onChange={(v) => { setCode(v); setCodeError(""); }} />
              {codeError && <p style={{ fontFamily: "'Courier Prime', monospace", fontSize: "12px", color: "#DC2626" }}>{codeError}</p>}
              <GhostButton label="Didn't get it? Send again" onClick={sendCode} />
            </div>
            <CTAFooter>
              <PrimaryButton label="Verify" onClick={verifyCode} disabled={code.length < 6} />
            </CTAFooter>
          </>
        )}

        {step === 3 && (
          <>
            <StepHeader title="Tell us about you" subtitle="Your contractor and clients will see these details." />
            <div className="flex flex-col gap-4 flex-1">
              <AuthTextField label="Full name" type="text" autoFocus placeholder="Karim Fathy" value={form.fullName} onChange={(e) => set({ fullName: e.target.value })} />
              <AuthTextField label="Email" type="email" placeholder="karim@example.com" error={emailError} value={form.email} onChange={(e) => set({ email: e.target.value })} />
              <AuthTextField label="Contractor you drive for" type="text" placeholder="Contractor's name" value={form.contractorName} onChange={(e) => set({ contractorName: e.target.value })} />
            </div>
            <CTAFooter>
              <PrimaryButton label="Continue" onClick={() => setStep(4)} disabled={!canStep3} />
            </CTAFooter>
          </>
        )}

        {step === 4 && (
          <>
            <StepHeader title="Your driving license" subtitle="The same details our team keeps for every driver." />
            <div className="flex flex-col gap-4 flex-1">
              <AuthTextField label="License number" type="text" autoFocus placeholder="DL-000000" value={form.licenseNumber} onChange={(e) => set({ licenseNumber: e.target.value })} />
              <AuthTextField label="License expiry" type="date" min={today()} error={expiryError} value={form.licenseExpiry} onChange={(e) => set({ licenseExpiry: e.target.value })} />
            </div>
            <CTAFooter>
              <PrimaryButton label="Continue" onClick={() => setStep(5)} disabled={!canStep4} />
            </CTAFooter>
          </>
        )}

        {step === 5 && (
          <>
            <StepHeader title="Supporting documents" subtitle="Your license and national ID - you can add these later too." />
            <div className="flex flex-col gap-3 flex-1">
              <FileUploadRow label="Driving license" hint="PDF - a copy of your driving license" fileName={form.licenseFile || undefined} onSelect={(n) => set({ licenseFile: n })} onRemove={() => set({ licenseFile: "" })} />
              <FileUploadRow label="National ID" hint="PDF - a copy of your national ID" fileName={form.nationalIdFile || undefined} onSelect={(n) => set({ nationalIdFile: n })} onRemove={() => set({ nationalIdFile: "" })} />
            </div>
            <CTAFooter>
              <PrimaryButton label="Continue" onClick={() => setStep(6)} />
            </CTAFooter>
          </>
        )}

        {step === 6 && (
          <>
            <StepHeader title="Review & confirm" subtitle="Make sure everything looks right before we set up your account." />
            <div className="flex flex-col gap-3 flex-1">
              <div className="rounded-2xl p-4" style={{ backgroundColor: "white" }}>
                <ReviewRow label="Name" value={form.fullName.trim()} />
                <ReviewRow label="Phone" value={form.phone} />
                <ReviewRow label="Email" value={form.email} />
                <ReviewRow label="Contractor" value={form.contractorName.trim()} />
                <ReviewRow label="License number" value={form.licenseNumber.trim()} />
                <ReviewRow label="License expiry" value={formatDate(form.licenseExpiry)} />
                <ReviewRow label="License file" value={form.licenseFile || "Not added"} />
                <ReviewRow label="National ID file" value={form.nationalIdFile || "Not added"} last />
              </div>
            </div>
            <CTAFooter>
              <PrimaryButton label="Confirm & Get Started" onClick={finish} />
            </CTAFooter>
          </>
        )}
      </div>
    </ScreenShell>
  );
}
