import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex flex-1 flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm border border-line-strong bg-surface p-6">
        <div className="mb-2 text-[10px] font-semibold tracking-[0.14em] text-accent uppercase">
          404
        </div>
        <h1 className="font-sans text-base font-medium uppercase">
          NOT FOUND
        </h1>
        <Link
          href="/"
          className="mt-5 flex items-center justify-between border border-fg bg-fg px-3.5 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-bg uppercase hover:border-accent hover:bg-accent hover:text-accent-fg"
        >
          <span>INDEX</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
