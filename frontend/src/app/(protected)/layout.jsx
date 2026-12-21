import { verifyAuthentication } from "../../lib/auth";
import { redirect } from "next/navigation";
import AuthSessionSync from "../../components/authSession/AuthSessionSync"

export default async function ProtectedLayout({ children }) {
    const user = await verifyAuthentication();

    if (!user) {
        redirect("/auth/login");
    }

    return (
        <>
          <AuthSessionSync user={user} />
          {children}
        </>
      );
} 
