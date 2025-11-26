import PageHeader from "@/app/(components)/PageHeader";
import UploadForm from "@/app/(components)/UploadForm";
import { uploadLimitMb } from "./actions";

export const metadata = {
  title: "Upload | Bloob Save Viewer",
};

export default function UploadPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-12 sm:px-10">
      <PageHeader
        eyebrow="Uploads"
        title="Upload your Bloobs Adventure Idle save"
        description="Files are parsed server-side, never exposed publicly, and cached as private snapshots for fast re-use across character pages."
      />
      <section className="glass rounded-3xl p-8">
        <UploadForm uploadLimitMb={uploadLimitMb} />
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/80">
            <p className="font-semibold text-white">Validation</p>
            <p>Single .es3 up to {uploadLimitMb} MB with graceful errors for malformed saves.</p>
          </div>
          <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/80">
            <p className="font-semibold text-white">Privacy</p>
            <p>Raw saves stay server-side with signed URL access only; UI renders from cached snapshots.</p>
          </div>
          <div className="rounded-2xl bg-white/5 p-4 text-sm text-white/80">
            <p className="font-semibold text-white">Speed</p>
            <p>Parser slices inventory, bank, skills, and codex data for instant deep-linked pages.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
