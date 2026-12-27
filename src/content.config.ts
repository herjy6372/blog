import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { getProject, PROJECTS } from './data/projects';

const posts = defineCollection({
  // src/content/posts/ko/slug.md → id 'ko/slug'
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    category: z.enum(['flutter', 'native', 'security', 'deploy']),
    // data/projects.ts에 없는 slug면 빌드를 멈춥니다
    project: z.string().refine((slug) => Boolean(getProject(slug)), {
      error: (issue) => `'${issue.input}' 프로젝트가 없습니다. 쓸 수 있는 값: ${PROJECTS.map((p) => p.slug).join(', ')}`,
    }),
    order: z.number(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
