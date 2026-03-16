import Link from "next/link";
import { getMarkdownList } from "@/src/lib/markdown";

export const dynamic = "force-static";

export default async function BlogsPage() {
  const posts = await getMarkdownList("blogs");

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-lg font-semibold tracking-tight text-neutral-900">
          Blog
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-neutral-600">
          Rough notes, research summaries, and implementation details — written
          to clarify my own thinking rather than to impress anyone.
        </p>
      </header>

      <div className="space-y-4">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="border-l border-neutral-200 pl-4"
          >
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-sm font-medium tracking-tight text-neutral-900">
                <Link
                  href={`/blogs/${post.slug}`}
                  className="underline-offset-4 hover:underline"
                >
                  {post.meta.title}
                </Link>
              </h2>
              {post.meta.date && (
                <span className="text-[11px] uppercase tracking-wide text-neutral-400">
                  {new Date(post.meta.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              )}
            </div>
            {post.meta.summary && (
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                {post.meta.summary}
              </p>
            )}
          </article>
        ))}

        {posts.length === 0 && (
          <p className="text-sm text-neutral-500">
            No notes published yet. First ones will be rough by design.
          </p>
        )}
      </div>
    </section>
  );
}

