#!/bin/sh
set -eu

DOMAIN_ESC=$(printf '%s' "${APP_DOMAIN:-}" | sed 's/\\/\\\\/g; s/"/\\"/g')
SELF_BOOL="false"
if [ "${SELF_HOSTED:-}" = "true" ]; then
  SELF_BOOL="true"
fi

cat >/usr/share/nginx/html/runtime-config.js <<EOF
window.__SIMSCHOOL_CONFIG__ = {
  appDomain: "${DOMAIN_ESC}",
  selfHosted: ${SELF_BOOL},
};
EOF

