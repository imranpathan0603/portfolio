import Link from "next/link";
import { Win95Window } from "@/components/retro/Win95Window";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-retro-grid flex items-center justify-center p-6">
      <Win95Window title="404 // RESOURCE NOT FOUND" accent="orange" className="max-w-lg w-full">
        <div className="space-y-4">
          <h1
            className="text-3xl text-[#12112b]"
            style={{ fontFamily: "var(--font-pixel)" }}
          >
            404 — NOT FOUND
          </h1>
          <p className="text-sm text-[#2c2748]">
            The requested repository case study or published article does not exist
            (or is currently marked as a private draft).
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/"
              className="retro-btn bg-[#3ec9b8] text-[#12112b] px-4 py-2 text-xs"
            >
              Return Home
            </Link>
            <Link
              href="/projects"
              className="retro-btn bg-[#f47a20] text-[#12112b] px-4 py-2 text-xs"
            >
              Browse Projects
            </Link>
          </div>
        </div>
      </Win95Window>
    </div>
  );
}
