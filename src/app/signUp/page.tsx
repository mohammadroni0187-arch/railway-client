import type { Metadata } from "next";
import AuthShell from "@/components/auth/auth-shell";

export const metadata: Metadata = {
  title: "Create account | Railway Booking (Demo)",
  description:
    "Create a Railway Booking demo account and start searching trains in seconds.",
};

const SignUpPage = () => {
  return <AuthShell initialMode="signup" />;
};

export default SignUpPage;
