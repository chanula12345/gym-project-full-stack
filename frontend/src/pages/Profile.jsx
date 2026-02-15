import ProfileSection from "../components/ProfileSection";
import ProtectedRoute from "../components/ProtectedRoute";

export default function ProfilePage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "trainer", "member"]}>
      <div className="relative min-h-screen w-full px-4 pb-12 pt-24 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950 via-black to-slate-950" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_20%_10%,rgba(99,102,241,0.16),transparent_60%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_85%_85%,rgba(56,189,248,0.10),transparent_60%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_420px_at_40%_90%,rgba(245,158,11,0.07),transparent_60%)]" />

        <div className="relative z-10 mx-auto max-w-6xl space-y-8">
          <div className="mx-auto max-w-2xl text-center mb-6">
            <h1 className="text-2xl font-extrabold text-slate-50">Profile</h1>
            <p className="mt-1 text-sm text-slate-300">Manage your account details.</p>
          </div>

          <div className="mt-6">
            <ProfileSection />
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
