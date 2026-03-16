import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";

export type MarkdownMeta = {
  title: string;
  date?: string;
  summary?: string;
  tags?: string[];
  status?: string;
};

export type MarkdownPost = {
  slug: string;
  meta: MarkdownMeta;
  content: string;
};

const contentDir = path.join(process.cwd(), "content");

async function parseMarkdownFile(
  subdir: string,
  slug: string,
): Promise<MarkdownPost | null> {
  const fullPath = path.join(contentDir, subdir, `${slug}.md`);
  if (!fs.existsSync(fullPath)) return null;

  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  const processedContent = await remark().use(html).process(content);
  const contentHtml = processedContent.toString();

  return {
    slug,
    meta: {
      title: data.title ?? slug,
      date: data.date,
      summary: data.summary,
      tags: data.tags,
      status: data.status,
    },
    content: contentHtml,
  };
}

export async function getMarkdownList(
  subdir: string,
): Promise<MarkdownPost[]> {
  const dir = path.join(contentDir, subdir);
  if (!fs.existsSync(dir)) return [];

  const files = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md"));

  const posts = await Promise.all(
    files.map((file) => {
      const slug = file.replace(/\.md$/, "");
      return parseMarkdownFile(subdir, slug);
    }),
  );

  return posts
    .filter((p): p is MarkdownPost => p !== null)
    .sort((a, b) => {
      if (!a.meta.date || !b.meta.date) return 0;
      return a.meta.date < b.meta.date ? 1 : -1;
    });
}

export async function getMarkdownBySlug(
  subdir: string,
  slug: string,
): Promise<MarkdownPost | null> {
  return parseMarkdownFile(subdir, slug);
}

