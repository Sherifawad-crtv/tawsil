import { useState } from "react";
import { haptic } from "../../lib/haptics";
import ScreenShell from "../ScreenShell";
import AuthTextField from "./AuthTextField";
import OtpInput from "./OtpInput";
import FileUploadRow from "./FileUploadRow";
import ReviewRow from "./ReviewRow";
import { StepDots, BackButton, StepHeader, PrimaryButton, GhostButton, CTAFooter, CTA_FOOTER_CLEARANCE } from "./StepChrome";
import type { ContractorProfile } from "../../lib/types";

const TOTAL_STEPS = 6;
const MOCK_OTP = "123456";
const emailOk = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim());

interface FormState {
  phone: string;
  firstName: string;
  lastName: string;
  email: string;
  companyName: string;
  nationalId: string;
  nationalIdFile: string;
  taxFile: string;
  companyFile: string;
}

/**
 * Contractor signup, built like the client's business signup and collecting what the
 * back office keeps for every contractor: company, national ID, contact details and the
 * three documents. Phone and code first, then the details, then the papers, then a review.
 */
export default function ContractorSignup({ onBack, onComplete }: { onBack: () => void; onComplete: (profile: ContractorProfile) => void }) {
  const [step, setStep] = useState(1);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [form, setForm] = useState<FormState>({
    phone: "",
    firstName: "",
    lastName: "",
    email: "",
    companyName: "",
    nationalId: "",
    nationalIdFile: "",
    taxFile: "",
    companyFile: "",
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
      fullName: `${form.firstName.trim()} ${form.lastName.trim()}`,
      companyName: form.companyName.trim(),
      nationalId: form.nationalId.trim(),
      phone: form.phone.trim(),
      username: "",
      email: form.email.trim(),
    });
  }

  const idDigits = form.nationalId.replace(/\s+/g, "");
  const idError = form.nationalId && !/^\d{14}$/.test(idDigits) ? "A national ID is 14 digits." : undefined;
  const emailError = form.email && !emailOk(form.email) ? "That doesn't look like an email address." : undefined;

  const canStep3 = form.firstName.trim().length > 1 && form.lastName.trim().length > 1 && emailOk(form.email);
  const canStep4 = form.companyName.trim().length > 1 && /^\d{14}$/.test(idDigits);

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
              <AuthTextField label="Mobile number" type="tel" inputMode="tel" autoFocus placeholder="+20 100 123 4567" value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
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
            <StepHeader title="Tell us about you" subtitle="This is how drivers and the Tawsil team will know you." />
            <div className="flex flex-col gap-4 flex-1">
              <AuthTextField label="First name" type="text" autoFocus placeholder="Ahmed" value={form.firstName} onChange={(e) => set({ firstName: e.target.value })} />
              <AuthTextField label="Last name" type="text" placeholder="Khan" value={form.lastName} onChange={(e) => set({ lastName: e.target.value })} />
              <AuthTextField label="Email" type="email" placeholder="ahmed@khanlogistics.com" error={emailError} value={form.email} onChange={(e) => set({ email: e.target.value })} />
            </div>
            <CTAFooter>
              <PrimaryButton label="Continue" onClick={() => setStep(4)} disabled={!canStep3} />
            </CTAFooter>
          </>
        )}

        {step === 4 && (
          <>
            <StepHeader title="Your company" subtitle="The same details our team keeps for every contractor." />
            <div className="flex flex-col gap-4 flex-1">
              <AuthTextField label="Company name" type="text" autoFocus placeholder="Khan Heavy Haulage" value={form.companyName} onChange={(e) => set({ companyName: e.target.value })} />
              <AuthTextField label="National ID" type="text" inputMode="numeric" placeholder="14 digits" error={idError} value={form.nationalId} onChange={(e) => set({ nationalId: e.target.value })} />
            </div>
            <CTAFooter>
              <PrimaryButton label="Continue" onClick={() => setStep(5)} disabled={!canStep4} />
            </CTAFooter>
          </>
        )}

        {step === 5 && (
          <>
            <StepHeader title="Supporting documents" subtitle="National ID and company papers - you can add these later too." />
            <div className="flex flex-col gap-3 flex-1">
              <FileUploadRow label="National ID" hint="PDF - a copy of your national ID" fileName={form.nationalIdFile || undefined} onSelect={(n) => set({ nationalIdFile: n })} onRemove={() => set({ nationalIdFile: "" })} />
              <FileUploadRow label="Tax registration" hint="PDF - your tax registration document" fileName={form.taxFile || undefined} onSelect={(n) => set({ taxFile: n })} onRemove={() => set({ taxFile: "" })} />
              <FileUploadRow label="Company registration" hint="PDF - your company registration document" fileName={form.companyFile || undefined} onSelect={(n) => set({ companyFile: n })} onRemove={() => set({ companyFile: "" })} />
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
                <ReviewRow label="Name" value={`${form.firstName.trim()} ${form.lastName.trim()}`} />
                <ReviewRow label="Phone" value={form.phone} />
                <ReviewRow label="Email" value={form.email} />
                <ReviewRow label="Company" value={form.companyName} />
                <ReviewRow label="National ID" value={idDigits} />
                <ReviewRow label="National ID file" value={form.nationalIdFile || "Not added"} />
                <ReviewRow label="Tax registration" value={form.taxFile || "Not added"} />
                <ReviewRow label="Company registration" value={form.companyFile || "Not added"} last />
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
