import { useState, useRef } from "react";
import { auth } from "./firebase";
import { RecaptchaVerifier, signInWithPhoneNumber }
  from "firebase/auth";

function OTPInput({ confirm }) {
  const [otp, setOtp] = useState("");

  const verifyOTP = async () => {
    try {
      const result = await confirm.confirm(otp);
      alert("Verified! User: " + result.user.uid);
    } catch (err) {
      alert("Invalid code: " + err.message);
    }
  };

  return (
    <>
      <input value={otp} onChange={e => setOtp(e.target.value)}
        placeholder="Enter OTP" />
      <button onClick={verifyOTP}>Verify OTP</button>
    </>
  );
}

export default function PhoneAuth() {
  const [phone, setPhone] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [error, setError] = useState("");
  const recaptchaRef = useRef(null);

  const resetRecaptcha = () => {
    recaptchaRef.current?.clear();
    recaptchaRef.current = null;
  };

  const getRecaptchaVerifier = () => {
    if (!recaptchaRef.current) {
      recaptchaRef.current = new RecaptchaVerifier(
        auth,
        "recaptcha-container",
        { size: "invisible" }
      );
    }

    return recaptchaRef.current;
  };

  const sendOTP = async () => {
    try {
      setError("");
      const verifier = getRecaptchaVerifier();
      await verifier.render();
      const cleanPhone = phone.replace(/\s/g, "");
      const result = await signInWithPhoneNumber(
        auth, cleanPhone, verifier
      );
      setConfirm(result);
    } catch (err) {
      setError(err.message);
      resetRecaptcha();
    }
  };

  if (confirm) return <OTPInput confirm={confirm} />;

  return (
    <>
      <div id="recaptcha-container"></div>
      <input value={phone} onChange={e => setPhone(e.target.value)}
        placeholder="+91 98765 43210" />
      <button onClick={sendOTP}>Send OTP</button>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </>
  );
}
