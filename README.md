# QCAI Engine v1

실제 엔진형 Cloudflare Workers 프로젝트입니다.

## 구조
- public/ : 기존 QCAI 프론트엔드
- src/index.js : Worker API 엔진
- migrations/0001_init.sql : D1 DB 스키마
- wrangler.jsonc : Static Assets + D1 + R2 바인딩
- package.json : 개발/배포 명령

## 구현된 API
- GET /api/health
- GET/POST /api/projects
- GET/POST /api/field-welds
- GET/POST /api/wirs
- GET/POST /api/inspections
- POST /api/files
- GET /api/files/:key
- GET /api/dashboard
- /api/ai/* : 외부 AI API 연결 자리

## Cloudflare 준비
1. Node.js 설치
2. npm install
3. npx wrangler login
4. D1 생성:
   npm run db:create
5. 생성된 database_id를 wrangler.jsonc에 입력
6. R2 생성:
   npm run r2:create
7. DB 마이그레이션:
   npm run db:migrate:remote
8. 배포:
   npm run deploy
9. Worker Custom Domain에 qcaii.store 연결

## 중요
보안/실사용 인증은 아직 production-ready가 아닙니다.
현재 admin/1234 같은 기존 프론트 로그인은 브라우저 UI 수준이므로,
상용 전 Cloudflare Access 또는 서버 세션/JWT를 붙여야 합니다.

AI API는 사용자 보안/API 정책에 맞춰 /api/ai/*에 연결하면 됩니다.
