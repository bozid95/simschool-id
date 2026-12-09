#!/bin/sh
set -eu

DOMAIN_ESC=$(printf '%s' "${APP_DOMAIN:-}" | sed 's/\\/\\\\/g; s/"/\\"/g')
SELF_BOOL="false"
if [ "${SELF_HOSTED:-}" = "true" ]; then
  SELF_BOOL="true"
fi
DEMO_BOOL="false"
DEMO_EMAIL_ESC=""
DEMO_PASS_ESC=""
if [ "${DEMO_MODE:-}" = "true" ]; then
  DEMO_BOOL="true"
  DEMO_EMAIL_ESC=$(printf '%s' "${DEMO_ADMIN_EMAIL:-admin@smkcontoh.sch.id}" | sed 's/\\/\\\\/g; s/"/\\"/g')
  DEMO_PASS_ESC=$(printf '%s' "${DEMO_ADMIN_PASSWORD:-Demo12345!}" | sed 's/\\/\\\\/g; s/"/\\"/g')
fi

cat >/usr/share/nginx/html/runtime-config.js <<EOF
window.__SIMSCHOOL_CONFIG__ = {
  appDomain: "${DOMAIN_ESC}",
  selfHosted: ${SELF_BOOL},
  demoMode: ${DEMO_BOOL},
  demoAdminEmail: "${DEMO_EMAIL_ESC}",
  demoAdminPassword: "${DEMO_PASS_ESC}",
};
EOF
