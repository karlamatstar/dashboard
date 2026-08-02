# AllStarQA 대시보드 접속

AllStarQA가 배포된 AWS EC2의 상태를 확인하고, 서버가 준비되면 DuckDNS 대시보드로 이동하는 개인용 진입 페이지입니다.

## 동작 흐름

1. 페이지 접속 시 AWS 제어 API로 현재 EC2·서비스 상태를 확인합니다.
2. 대시보드가 온라인이면 `https://allstarqa.duckdns.org/`로 자동 이동합니다.
3. 서버가 중지되어 있으면 EC2 시작 버튼을 표시합니다.
4. 시작 요청 후 EC2 실행과 AllStarQA 서비스 준비 상태를 주기적으로 확인합니다.
5. 대시보드가 정상 응답하면 자동으로 이동합니다.

서버는 준비 완료 시점부터 최대 1시간 뒤 자동으로 중지되며, 서버 측에서 한국 날짜 기준 하루 시작 횟수를 제한합니다.

## 공개 범위와 보안

- 이 저장소와 GitHub Pages는 공개 상태이며 포트폴리오 사이트에서는 링크하지 않습니다.
- AWS 자격 증명, 인스턴스 ID와 내부 오류 정보는 브라우저에 저장하지 않습니다.
- 현재 제어 API는 서버 측 시작 횟수 제한과 자동 종료로 비용을 보호합니다.
- 실제 개인 인증이 필요하다면 프런트엔드 비밀번호가 아니라 API Gateway·Lambda 측 인증을 추가해야 합니다.

## 배포

`main` 브랜치에 푸시하면 GitHub Actions가 정적 파일을 GitHub Pages에 배포합니다.

- 접속 주소: `https://karlamatstar.github.io/dashboard/`
- 대시보드: `https://allstarqa.duckdns.org/`
