import { Loader2, Tag } from "lucide-react";

export default function Loader({ label = "Checking your session..." }) {
    return (
        <div
            className="flex min-h-screen w-full flex-col items-center justify-center bg-[#FAF9F7] px-4 text-zinc-900"
            role="status"
            aria-live="polite"
        >
            <div className="mb-5 grid size-12 place-items-center rounded-2xl bg-[#E97D1A] text-white shadow-lg shadow-orange-950/15">
                <Tag className="size-6" strokeWidth={2.5} />
            </div>

            <div className="flex items-center gap-2.5 text-sm font-medium text-zinc-600">
                <Loader2 className="size-4 animate-spin text-[#E97D1A]" />
                <span>{label}</span>
            </div>
        </div>
    );
}
