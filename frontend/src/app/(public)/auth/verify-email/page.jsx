import VerifyEmailCard from "../../../../features/auth/components/verifyEmail/Verify"; // aapka exact path

export default async function VerifyEmailPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const token =
    typeof resolvedParams?.token === "string"
      ? resolvedParams.token.trim()
      : "";

  return <VerifyEmailCard token={token} />;
}