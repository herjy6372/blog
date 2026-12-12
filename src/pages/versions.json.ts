// 프로젝트별 최신 버전 · 최근 변경 (한국어) — TeraBlack 스쿨 오피스의 DEMO 직원이 읽어 최신 소식을 알려 준다.
// 주소: /blog/versions.json (빌드할 때 projects.ts · changelog.ts에서 만들어짐)
import type { APIRoute } from 'astro';
import { PROJECTS } from '../data/projects';
import { CHANGELOG } from '../data/changelog';

export const GET: APIRoute = () => {
  const projects = Object.fromEntries(PROJECTS.map((p) => [p.slug, {
    name: p.ko.name,
    version: p.version ?? null,
    status: p.ko.status,
    updates: CHANGELOG.filter((e) => e.project === p.slug).slice(0, 3).map((e) => ({ version: e.version, date: e.date ?? null, items: e.ko })),
  }]));
  const updated = CHANGELOG.map((e) => e.date ?? '').sort().at(-1) ?? null;
  return new Response(JSON.stringify({ updated, projects }), { headers: { 'content-type': 'application/json; charset=utf-8' } });
};
