import Link from "next/link";

export default function Home() {
  return (
    <section className="space-y-8">
      <div className="space-y-3">
        <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
          AI / ML Engineering
        </p>
        <h1 className="text-2xl font-semibold leading-snug tracking-tight text-neutral-900">
          Building AI systems that actually ship.
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-neutral-600">
          I work at the intersection of{" "}
          <span className="font-medium text-neutral-800">
            applied machine learning
          </span>{" "}
          and{" "}
          <span className="font-medium text-neutral-800">
            production engineering
          </span>
          — designing retrieval systems, evaluation loops, and end-to-end
          workflows that make models useful to real teams.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-medium tracking-tight text-neutral-900">
          What I&apos;m doing today
        </h2>
        <p className="text-sm leading-relaxed text-neutral-700">
          Focused on{" "}
          <span className="font-medium">
            RAG systems, evaluation, and ML engineering
          </span>{" "}
          — building small, observable pieces that can be shipped and iterated
          on quickly.
        </p>
        <Link
          href="/today"
          className="inline-flex text-xs font-medium text-neutral-700 underline underline-offset-4"
        >
          See the daily log →
        </Link>
      </div>

      <div className="grid gap-6 text-sm text-neutral-700 sm:grid-cols-2">
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
            Work
          </h3>
          <p className="leading-relaxed">
            Case-study style write-ups of systems I&apos;ve designed and built.
            Each project covers the problem, approach, challenges, and what I
            learned.
          </p>
          <Link
            href="/projects"
            className="inline-flex text-xs font-medium text-neutral-700 underline underline-offset-4"
          >
            View projects
          </Link>
        </div>
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
            Notes
          </h3>
          <p className="leading-relaxed">
            Developer notes, paper summaries, and mistakes I made while
            building things — written to clarify my own thinking rather than to
            market anything.
          </p>
          <Link
            href="/blogs"
            className="inline-flex text-xs font-medium text-neutral-700 underline underline-offset-4"
          >
            Browse notes
          </Link>
        </div>
      </div>
    </section>
  );
}
