# 포시즌 정적 사이트 이미지 (doc/사내-서버-배포-가이드.md)
# 레지스트리 없이 서버 PC 가 저장소에서 직접 빌드한다(compose up --build).
# 사이트 파일(public/)을 이미지 안에 넣는다 — 되돌리기는 옛 커밋으로 checkout 한 뒤 다시 빌드하면 된다.
# 기반 이미지는 다이제스트로 고정한다(nginx 1.30.9 stable-alpine). 올릴 때는 docker pull 뒤 다이제스트를 바꾸고 시험한다.
FROM nginx:stable-alpine@sha256:83cc137be6094da4a311e2882a048eb15d463ff06250f4c05dd611d27468bdce

COPY deploy/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY deploy/nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY public/ /usr/share/nginx/html/

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1
