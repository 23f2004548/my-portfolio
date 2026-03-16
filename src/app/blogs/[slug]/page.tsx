import { notFound } from "next/navigation";
import Link from "next/link";
import { getMarkdownBySlug, getMarkdownList } from "@/src/lib/markdown";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getMarkdownList("blogs");
  return posts.map((post) => ({ slug: post.slug }));
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getMarkdownBySlug("blogs", slug);

  if (!post) return notFound();

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500">
          Note
        </p>
        <h1 className="text-lg font-semibold tracking-tight text-neutral-900">
          {post.meta.title}
        </h1>
        {post.meta.date && (
          <p className="text-xs text-neutral-500">
            {new Date(post.meta.date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        )}
      </header>

      <div
        className="prose prose-sm max-w-none text-neutral-800 prose-headings:text-neutral-900 prose-p:leading-relaxed prose-code:text-neutral-900"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      <footer className="pt-4 text-xs text-neutral-500">
        <Link
          href="/blogs"
          className="underline-offset-4 hover:underline"
        >
          ← Back to all notes
        </Link>
      </footer>
    </article>
  );
}

