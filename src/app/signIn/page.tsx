import type { Metadata } from "next";
import AuthShell from "@/components/auth/auth-shell";

export const metadata: Metadata = {
  title: "Sign in | Railway Booking (Demo)",
  description:
    "Sign in to your Railway Booking demo account and continue planning your journey.",
};

const SignInPage = () => {
  return <AuthShell initialMode="signin" />;
};

export default SignInPage;