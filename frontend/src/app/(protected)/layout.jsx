import { verifyAuthentication } from "../../lib/auth";
import { redirect } from "next/navigation"

export default async function ProtectedLayout({ children }) {
    const user = await verifyAuthentication();

    if (!user) {
        redirect("/auth/login");
    }

    return (
        <>
            {children}
        </>
    );
}