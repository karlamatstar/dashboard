import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const [html, css, script, readme] = await Promise.all([
  readFile(new URL("index.html", root), "utf8"),
  readFile(new URL("styles.css", root), "utf8"),
  readFile(new URL("app.js", root), "utf8"),
  readFile(new URL("README.md", root), "utf8"),
]);

test("독립 대시보드 진입 화면만 제공한다", () => {
  assert.match(html, /AllStarQA 대시보드 접속/);
  assert.doesNotMatch(html, /포트폴리오|프로젝트 전체 보기|경력/);
  assert.match(html, /noindex,nofollow/);
  assert.match(html, /서버 시작으로 서버를 활성화하고 대시보드에 진입/);
  assert.match(css, /@media \(max-width: 640px\)/);
});

test("EC2 상태 확인과 서버 시작 API를 사용한다", () => {
  assert.match(script, /\/status/);
  assert.match(script, /\/start/);
  assert.match(script, /method: "POST"/);
  assert.match(script, /현재 대시보드 접속 서버가 중지되어 있습니다/);
  assert.match(script, /action: "서버 시작"/);
  assert.match(script, /allstarqa\.duckdns\.org/);
});

test("온라인 상태에서 DuckDNS 대시보드로 이동한다", () => {
  assert.match(script, /state === "online"/);
  assert.match(script, /window\.location\.replace\(DASHBOARD_URL\)/);
  assert.match(html, /id="direct-link"[^>]*hidden/);
  assert.match(script, /elements\.direct\.hidden = nextState !== "online"/);
  assert.match(readme, /포트폴리오 사이트에서는 링크하지 않습니다/);
});
