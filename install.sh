#!/usr/bin/env bash
set -euo pipefail

INSTALLER_VERSION="0.1.0-beta.15"
REPO_URL="${SIMSCHOOL_REPO:-https://github.com/bozid95/simschool-id.git}"
REF="${SIMSCHOOL_REF:-v$INSTALLER_VERSION}"
APP_DIR="${SIMSCHOOL_DIR:-/opt/simschool}"
PROXY_PORT="${SIMSCHOOL_PROXY_PORT:-}"
PROXY_BIND="${SIMSCHOOL_PROXY_BIND:-127.0.0.1}"
DOKPLOY_DIR="/etc/dokploy"
DOKPLOY_DYNAMIC="$DOKPLOY_DIR/traefik/dynamic"
ROUTE_FILE="$DOKPLOY_DYNAMIC/simschool.yml"
MODE=""
ROUTE_WRITTEN=""
APP_STARTED=""
STEP_TOTAL=7
CHILD_PID=""
STEP_LOG=""

if [ -t 1 ] && [ -z "${NO_COLOR:-}" ]; then
  C_RESET=$'\033[0m'
  C_BOLD=$'\033[1m'
  C_DIM=$'\033[2m'
  C_BLUE=$'\033[1;34m'
  C_CYAN=$'\033[36m'
  C_GREEN=$'\033[1;32m'
  C_YELLOW=$'\033[1;33m'
  C_RED=$'\033[1;31m'
else
  C_RESET="" C_BOLD="" C_DIM="" C_BLUE="" C_CYAN="" C_GREEN="" C_YELLOW="" C_RED=""
fi

banner() {
  local pad
  pad=$((34 - ${#INSTALLER_VERSION}))
  if [ "$pad" -lt 1 ]; then pad=1; fi
  printf '\n%s╭────────────────────────────────────────────────────────╮%s\n' "$C_CYAN" "$C_RESET"
  printf '%s│%s  %sSIMSchool Installer%s %sv%s%s%*s%s│%s\n' "$C_CYAN" "$C_RESET" "$C_BOLD" "$C_RESET" "$C_CYAN" "$INSTALLER_VERSION" "$C_RESET" "$pad" "" "$C_CYAN" "$C_RESET"
  printf '%s│%s  %sSistem Manajemen Sekolah All-in-One · Self-Hosted%s     %s│%s\n' "$C_CYAN" "$C_RESET" "$C_DIM" "$C_RESET" "$C_CYAN" "$C_RESET"
  printf '%s╰────────────────────────────────────────────────────────╯%s\n' "$C_CYAN" "$C_RESET"
}

info() { printf '\n%s==>%s %s\n' "$C_BLUE" "$C_RESET" "$*"; }
step_header() {
  local cur="$1" title="$2" pct filled empty bar_fill="" bar_empty="" bar_color="$C_CYAN"
  pct=$((cur * 100 / STEP_TOTAL))
  filled=$((cur * 20 / STEP_TOTAL))
  empty=$((20 - filled))
  if [ "$cur" -ge "$STEP_TOTAL" ]; then bar_color="$C_GREEN"; fi
  local i
  for ((i = 0; i < filled; i++)); do bar_fill+="━"; done
  for ((i = 0; i < empty; i++)); do bar_empty+="─"; done
  printf '\n%s==>%s %s[%d/%d]%s %s\n' "$C_BLUE" "$C_RESET" "$C_BOLD" "$cur" "$STEP_TOTAL" "$C_RESET" "$title"
  printf '    %s%s%s%s%s  %s%3d%%%s\n' "$bar_color" "$bar_fill" "$C_RESET" "$C_DIM" "$bar_empty" "$C_DIM" "$pct" "$C_RESET"
}
ok() { printf '  %s✔%s %s\n' "$C_GREEN" "$C_RESET" "$*"; }
warn() { printf '  %s!%s %s\n' "$C_YELLOW" "$C_RESET" "$*"; }
fail() { printf '  %s✘%s %s\n' "$C_RED" "$C_RESET" "$*" >&2; exit 1; }

ask() {
  local var="$1" prompt="$2" default="${3:-}" value="${!1:-}"
  if [ -n "$value" ]; then
    printf -v "$var" '%s' "$value"
    return 0
  fi
  local label="$prompt"
  if [ -n "$default" ]; then label="$prompt [$default]"; fi
  while true; do
    printf '%s: ' "$label"
    read -r value </dev/tty || true
    value="${value:-$default}"
    if [ -n "$value" ]; then
      printf -v "$var" '%s' "$value"
      return 0
    fi
    warn "$prompt wajib diisi, coba lagi."
  done
}

ask_npsn() {
  local value="${SCHOOL_NPSN:-}"
  if [ -n "$value" ]; then
    if [ "$value" = "-" ]; then SCHOOL_NPSN="-"; return 0; fi
    [ "${#value}" -le 32 ] || fail "SCHOOL_NPSN maksimal 32 karakter atau '-'"
    SCHOOL_NPSN="$value"
    return 0
  fi
  while true; do
    printf 'NPSN (opsional, mis. 20101234 atau P2960123, Enter untuk lewati): '
    read -r value </dev/tty || true
    if [ -z "$value" ] || [ "$value" = "-" ]; then
      SCHOOL_NPSN="-"
      return 0
    fi
    if [ "${#value}" -le 32 ]; then
      SCHOOL_NPSN="$value"
      return 0
    fi
    warn "NPSN maksimal 32 karakter (atau tekan Enter untuk lewati)."
  done
}

ask_email() {
  local value="${ADMIN_EMAIL:-}"
  if [ -n "$value" ]; then
    [[ "$value" =~ ^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$ ]] || fail "Format ADMIN_EMAIL tidak valid: $value"
    ADMIN_EMAIL="$value"
    return 0
  fi
  while true; do
    printf 'Email admin (untuk login dan sertifikat HTTPS): '
    read -r value </dev/tty || true
    if [[ "$value" =~ ^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$ ]]; then
      ADMIN_EMAIL="$value"
      return 0
    fi
    warn "Masukkan alamat email yang valid (contoh: operator@sekolah.sch.id)."
  done
}

choose_level() {
  local -a levels=(tk ra sd mi smp mts sma smk ma mak pkbm pesantren)
  local -a labels=(TK RA SD MI SMP MTs SMA "SMK (bawaan)" MA MAK "PKBM (Paket A/B/C)" "Pondok Pesantren")
  if [ -n "${SCHOOL_LEVEL:-}" ]; then
    SCHOOL_LEVEL=$(printf '%s' "$SCHOOL_LEVEL" | tr '[:upper:]' '[:lower:]')
    return 0
  fi
  printf 'Jenjang sekolah:\n'
  printf '   1) %-6s  2) %-6s  3) %-6s  4) %-6s  5) %-6s\n' "${labels[0]}" "${labels[1]}" "${labels[2]}" "${labels[3]}" "${labels[4]}"
  printf '   6) %-6s  7) %-6s  8) %-12s  9) %-6s 10) %-6s\n' "${labels[5]}" "${labels[6]}" "${labels[7]}" "${labels[8]}" "${labels[9]}"
  printf '  11) %-20s 12) %s\n' "${labels[10]}" "${labels[11]}"
  local pick=""
  while true; do
    printf 'Pilih nomor jenjang [8]: '
    read -r pick </dev/tty || true
    pick="${pick:-8}"
    if [[ "$pick" =~ ^[0-9]+$ ]] && [ "$pick" -ge 1 ] && [ "$pick" -le 12 ]; then
      SCHOOL_LEVEL="${levels[$((pick - 1))]}"
      return 0
    fi
    warn "Masukkan angka 1 sampai 12."
  done
}

choose_tz() {
  local -a tzs=(Asia/Jakarta Asia/Makassar Asia/Jayapura)
  if [ -n "${SCHOOL_TZ:-}" ]; then return 0; fi
  printf 'Zona waktu:\n'
  printf '   1) WIB  — Asia/Jakarta (bawaan)\n'
  printf '   2) WITA — Asia/Makassar\n'
  printf '   3) WIT  — Asia/Jayapura\n'
  local pick=""
  while true; do
    printf 'Pilih nomor zona waktu [1]: '
    read -r pick </dev/tty || true
    pick="${pick:-1}"
    if [[ "$pick" =~ ^[1-3]$ ]]; then
      SCHOOL_TZ="${tzs[$((pick - 1))]}"
      return 0
    fi
    warn "Masukkan angka 1, 2, atau 3."
  done
}

ask_auto_backup() {
  local val="${ENABLE_AUTO_BACKUP:-}"
  if [ -z "$val" ]; then
    printf 'Aktifkan backup database harian otomatis ke %s/backups? (y/N): ' "$APP_DIR"
    read -r val </dev/tty || true
  fi
  case "$val" in
    y | Y | yes | YES | true | 1) ENABLE_AUTO_BACKUP="y" ;;
    *) ENABLE_AUTO_BACKUP="n" ;;
  esac
}

progress() {
  [ -t 1 ] || return 0
  local -a frames=('⠋' '⠙' '⠹' '⠸' '⠼' '⠴' '⠦' '⠧' '⠇' '⠏')
  local tick="${3:-$2}"
  local idx=$((tick % ${#frames[@]}))
  printf '\r  %s%s%s %s %s(%d dtk)%s   ' "$C_YELLOW" "${frames[$idx]}" "$C_RESET" "$1" "$C_DIM" "$2" "$C_RESET"
}

progress_done() { [ -t 1 ] && printf '\r\033[K' || true; }

run_step() {
  local label="$1"
  shift
  STEP_LOG=$(mktemp /tmp/simschool-step.XXXXXX)
  local start=$SECONDS tick=0 rc=0
  "$@" >"$STEP_LOG" 2>&1 &
  CHILD_PID=$!
  while kill -0 "$CHILD_PID" 2>/dev/null; do
    progress "$label" $((SECONDS - start)) "$tick"
    sleep 0.2
    tick=$((tick + 1))
  done
  wait "$CHILD_PID" || rc=$?
  CHILD_PID=""
  progress_done
  local elapsed=$((SECONDS - start))
  if [ "$rc" -eq 0 ]; then
    rm -f "$STEP_LOG"
    STEP_LOG=""
    printf '  %s✔%s %s %s(%d dtk)%s\n' "$C_GREEN" "$C_RESET" "$label" "$C_DIM" "$elapsed" "$C_RESET"
    return 0
  fi
  grep -v '^W:' "$STEP_LOG" | tail -n 30 >&2 || true
  rm -f "$STEP_LOG"
  STEP_LOG=""
  return "$rc"
}

random_secret() { tr -dc 'A-Za-z0-9' </dev/urandom | head -c "${1:-32}"; }

slugify() {
  printf '%s' "$1" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//' | cut -c1-60
}

check_system() {
  step_header 1 "Memeriksa server"
  [ "$(id -u)" -eq 0 ] || fail "Jalankan sebagai root: curl -fsSL <url>/install.sh | sudo bash"
  [ -r /etc/os-release ] || fail "Sistem operasi tidak dikenali"
  . /etc/os-release
  case "${ID:-}" in
    ubuntu | debian) ok "Sistem operasi: ${PRETTY_NAME:-$ID}" ;;
    *) fail "Didukung: Ubuntu 22.04/24.04 atau Debian 12 (terdeteksi: ${PRETTY_NAME:-tidak diketahui})" ;;
  esac
  local mem_mb
  mem_mb=$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)
  [ "$mem_mb" -ge 1800 ] || fail "RAM minimal 2 GB (terdeteksi ${mem_mb} MB)"
  ok "RAM: ${mem_mb} MB"
  local disk_mb
  disk_mb=$(df -Pm / | awk 'NR==2 {print $4}')
  if [ -n "$disk_mb" ] && [ "$disk_mb" -lt 2500 ]; then
    fail "Ruang disk tersisa ${disk_mb} MB (minimal 2,5 GB kosong). Bersihkan disk dulu (mis. docker system prune -af) atau perbesar volume VPS."
  fi
  ok "Disk tersedia: ${disk_mb} MB"
  detect_mode
}

ports_busy() {
  ss -ltnH '( sport = :80 or sport = :443 )' | grep -q .
}

detect_mode() {
  if [ -n "$PROXY_PORT" ]; then
    [[ "$PROXY_PORT" =~ ^[0-9]+$ ]] || fail "SIMSCHOOL_PROXY_PORT harus angka (mis. 8080)"
    if ss -ltnH "sport = :$PROXY_PORT" | grep -q .; then
      fail "Port $PROXY_PORT sudah dipakai. Pilih port lain, mis. SIMSCHOOL_PROXY_PORT=8090"
    fi
    MODE=proxy
    ok "Mode reverse proxy: aplikasi dibuka di $PROXY_BIND:$PROXY_PORT"
    return 0
  fi
  if ! ports_busy; then
    MODE=caddy
    ok "Port 80 dan 443 tersedia, HTTPS dipasang otomatis"
    return 0
  fi
  if [ -d "$DOKPLOY_DYNAMIC" ] && command -v docker >/dev/null 2>&1 &&
    docker network inspect dokploy-network >/dev/null 2>&1; then
    grep -q 'letsencrypt' "$DOKPLOY_DIR/traefik/traefik.yml" 2>/dev/null ||
      fail "Dokploy terdeteksi, tetapi pengaturan HTTPS Traefik-nya tidak dikenali. Tidak ada yang diubah."
    MODE=dokploy
    ok "Dokploy terdeteksi: SIMSchool memakai Traefik milik Dokploy, tanpa membuka port baru"
    return 0
  fi
  warn "Port 80/443 sudah dipakai program lain yang belum didukung otomatis."
  printf '  Pilihan termudah: pasang di VPS baru atau gunakan mode reverse proxy (SIMSCHOOL_PROXY_PORT=8080).\n'
  printf '  Untuk pengelola server: panduan manual di docs/SELF_HOSTING.md bagian "Server yang sudah memakai reverse proxy".\n'
  fail "Instalasi dihentikan tanpa mengubah apa pun"
}

install_packages() {
  step_header 2 "Memasang paket dasar & Docker"
  export DEBIAN_FRONTEND=noninteractive
  run_step "Memperbarui daftar paket" apt-get update -qq || fail "Gagal memperbarui daftar paket"
  run_step "Memasang paket dasar" apt-get install -y -qq ca-certificates curl git cron dnsutils ||
    fail "Gagal memasang paket dasar"
  if ! command -v docker >/dev/null 2>&1; then
    run_step "Memasang Docker" bash -c 'curl -fsSL https://get.docker.com | sh' || fail "Gagal memasang Docker"
  fi
  docker compose version >/dev/null 2>&1 || fail "Docker Compose v2 tidak tersedia"
  systemctl enable --now docker >/dev/null 2>&1 || true
  systemctl enable --now cron >/dev/null 2>&1 || true
  ok "Docker $(docker --version | awk '{print $3}' | tr -d ,)"
}

collect_input() {
  step_header 3 "Data sekolah & alamat aplikasi"
  local non_interactive=0
  if [ -n "${SCHOOL_NAME:-}" ] && [ -n "${ADMIN_EMAIL:-}" ] && [ -n "${APP_DOMAIN:-}" ]; then
    non_interactive=1
  fi
  ask SCHOOL_NAME "Nama sekolah"
  ask_npsn
  choose_level
  choose_tz
  ask ADMIN_NAME "Nama admin"
  ask_email
  SCHOOL_SLUG="${SCHOOL_SLUG:-$(slugify "$SCHOOL_NAME")}"
  info "Alamat aplikasi"
  PUBLIC_IP=$(curl -fsS4 --max-time 10 https://api.ipify.org 2>/dev/null || true)
  local auto_domain=""
  if [[ "$PUBLIC_IP" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    auto_domain="${PUBLIC_IP//./-}.sslip.io"
    printf 'Belum punya domain? Tekan Enter untuk memakai alamat gratis %s\n' "$auto_domain"
    printf '(bisa diganti ke domain sendiri kapan saja dengan: simschool domain <domain-baru>)\n'
  fi
  ask APP_DOMAIN "Domain aplikasi (mis. sim.smkn1contoh.sch.id)" "$auto_domain"
  APP_DOMAIN=$(printf '%s' "$APP_DOMAIN" | tr '[:upper:]' '[:lower:]' | sed -E 's#^https?://##; s#/.*$##')
  ask_auto_backup
  if [ "$non_interactive" -eq 0 ]; then
    printf '\n\033[1mRingkasan pemasangan:\033[0m\n'
    printf '  Sekolah        : %s (%s)\n' "$SCHOOL_NAME" "$(printf '%s' "$SCHOOL_LEVEL" | tr '[:lower:]' '[:upper:]')"
    printf '  Zona waktu     : %s\n' "$SCHOOL_TZ"
    printf '  Admin          : %s <%s>\n' "$ADMIN_NAME" "$ADMIN_EMAIL"
    printf '  Domain         : https://%s\n' "$APP_DOMAIN"
    printf '  Backup harian  : %s\n\n' "$([ "$ENABLE_AUTO_BACKUP" = y ] && echo "Aktif (retensi 7 hari)" || echo "Tidak (manual via simschool backup)")"
    local confirm=""
    printf 'Mulai pemasangan sekarang? [Y/n]: '
    read -r confirm </dev/tty || true
    case "$confirm" in "" | y | Y | yes | YES) ;; *) fail "Pemasangan dibatalkan oleh pengguna." ;; esac
  fi
}

check_dns() {
  info "Memeriksa domain $APP_DOMAIN"
  local public_ip="${PUBLIC_IP:-}" resolved
  resolved=$(dig +short A "$APP_DOMAIN" | tail -n1)
  if [ -z "$resolved" ]; then
    warn "Domain belum mengarah ke mana pun. Buat record A $APP_DOMAIN → ${public_ip:-IP server ini}."
  elif [ -n "$public_ip" ] && [ "$resolved" != "$public_ip" ]; then
    warn "Domain mengarah ke $resolved, sedangkan IP server ini $public_ip."
  else
    ok "Domain mengarah ke server ini"
    return 0
  fi
  warn "Tanpa DNS yang benar, sertifikat HTTPS gagal dibuat."
  local answer="${SIMSCHOOL_IGNORE_DNS:-}"
  if [ -z "$answer" ]; then
    printf 'Tetap lanjut? (y/N): '
    read -r answer </dev/tty || true
  fi
  case "$answer" in y | Y | yes | 1) ;; *) fail "Dibatalkan. Atur DNS lalu jalankan ulang installer." ;; esac
}

preflight_dokploy() {
  [ "$MODE" = dokploy ] || return 0
  info "Memeriksa Dokploy"
  if [ ! -f "$APP_DIR/.env" ] && [ -n "$(docker ps -aq --filter label=com.docker.compose.project=simschool)" ]; then
    fail "Sudah ada aplikasi Docker bernama simschool di server ini. Tidak ada yang diubah."
  fi
  local rule="Host(\`$APP_DOMAIN\`)"
  if grep -rlF --exclude=simschool.yml "$rule" "$DOKPLOY_DYNAMIC" 2>/dev/null | grep -q . ||
    docker ps --format '{{.Labels}}' | grep -qF "$rule"; then
    fail "Domain $APP_DOMAIN sudah dipakai aplikasi lain di Dokploy. Pakai subdomain lain. Tidak ada yang diubah."
  fi
  ok "Domain $APP_DOMAIN belum dipakai aplikasi lain"
}

other_hosts() {
  docker ps --format '{{.Labels}}' | grep -o 'Host(`[^`]*`)' | sed 's/Host(`//; s/`)//' |
    grep -vxF "$APP_DOMAIN" | sort -u | head -n 3
}

host_status() {
  curl -sk -o /dev/null -w '%{http_code}' --max-time 10 --resolve "$1:443:127.0.0.1" "https://$1/" || true
}

rollback_dokploy() {
  rm -f "$ROUTE_FILE"
  cd "$APP_DIR"
  if [ -f "$APP_DIR/.installed" ]; then docker compose down >/dev/null 2>&1 || true; else docker compose down -v >/dev/null 2>&1 || true; fi
  warn "Semua perubahan SIMSchool sudah dibatalkan. Aplikasi lain di Dokploy tetap berjalan seperti sebelumnya."
  printf '  Saran: pasang di VPS baru, atau gunakan subdomain yang belum dipakai aplikasi lain.\n'
  fail "$1"
}

setup_dokploy_route() {
  [ "$MODE" = dokploy ] || return 0
  info "Menghubungkan $APP_DOMAIN lewat Traefik Dokploy"
  mkdir -p "$APP_DIR/backups"
  cp -a "$DOKPLOY_DYNAMIC" "$APP_DIR/backups/traefik-dynamic-$(date +%Y%m%d-%H%M%S)"
  local hosts h before=() i=0
  hosts=$(other_hosts)
  for h in $hosts; do before+=("$(host_status "$h")"); done
  local redirect=""
  if grep -rqs 'redirect-to-https:' "$DOKPLOY_DYNAMIC"; then redirect="      middlewares: [redirect-to-https]"; fi
  local tmp="$APP_DIR/.simschool-route.yml"
  cat >"$tmp" <<YAML
http:
  routers:
    simschool:
      rule: Host(\`$APP_DOMAIN\`)
      entryPoints: [websecure]
      service: simschool
      tls:
        certResolver: letsencrypt
    simschool-http:
      rule: Host(\`$APP_DOMAIN\`)
      entryPoints: [web]
      service: simschool
$redirect
  services:
    simschool:
      loadBalancer:
        servers:
          - url: http://simschool-web:80
YAML
  ROUTE_WRITTEN=1
  install -m 644 "$tmp" "$ROUTE_FILE"
  rm -f "$tmp"
  local ready=""
  local start=$SECONDS
  while [ $((SECONDS - start)) -lt 180 ]; do
    progress "Menunggu Traefik meneruskan domain dan membuat sertifikat HTTPS" $((SECONDS - start))
    if curl -fsk --max-time 5 --resolve "$APP_DOMAIN:443:127.0.0.1" "https://$APP_DOMAIN/api/health" >/dev/null 2>&1; then
      ready=1
      break
    fi
    sleep 1
  done
  progress_done
  [ -n "$ready" ] || rollback_dokploy "Traefik Dokploy tidak meneruskan $APP_DOMAIN ke SIMSchool."
  [ -z "$hosts" ] || printf '  Memeriksa aplikasi lain di Dokploy: %s\n' "$(echo $hosts)"
  for h in $hosts; do
    local now
    now=$(host_status "$h")
    if [ "${before[$i]}" != "000" ] && [ "$now" = "000" ]; then
      rollback_dokploy "Aplikasi lain ($h) tidak merespons setelah SIMSchool dipasang."
    fi
    i=$((i + 1))
  done
  ok "$APP_DOMAIN terhubung; aplikasi lain di Dokploy tetap normal"
}

fetch_app() {
  step_header 4 "Mengambil aplikasi ke $APP_DIR"
  if [ -d "$APP_DIR/.git" ]; then
    run_step "Memperbarui kode aplikasi" bash -c "git -C '$APP_DIR' fetch --tags --force --quiet origin && git -C '$APP_DIR' checkout --quiet '$REF' && ( ! git -C '$APP_DIR' symbolic-ref -q HEAD >/dev/null || git -C '$APP_DIR' pull --quiet --ff-only origin '$REF' )" ||
      fail "Gagal memperbarui kode aplikasi"
  else
    run_step "Mengunduh kode aplikasi" git clone --quiet --branch "$REF" "$REPO_URL" "$APP_DIR" ||
      fail "Gagal mengunduh kode aplikasi"
  fi
  git -C "$APP_DIR" config core.fileMode false
  ok "Versi $(git -C "$APP_DIR" describe --tags --always)"
}

write_env() {
  if [ -f "$APP_DIR/.env" ]; then
    ok "Konfigurasi lama dipakai ($APP_DIR/.env)"
    return 0
  fi
  info "Membuat konfigurasi dengan kata sandi acak"
  umask 077
  local compose_file="docker-compose.prod.yml:docker-compose.selfhost.yml"
  if [ "$MODE" = proxy ]; then compose_file="docker-compose.prod.yml:docker-compose.proxy.yml"; fi
  if [ "$MODE" = dokploy ]; then compose_file="docker-compose.prod.yml:docker-compose.dokploy.yml"; fi
  local telemetry_enabled="${SIMSCHOOL_TELEMETRY_ENABLED:-}"
  if [ -z "$telemetry_enabled" ]; then
    local tel_answer="y"
    if [ -r /dev/tty ]; then
      printf '\n%sTampilkan sekolah Anda di Peta Pengguna Resmi SIMSchool?%s\n' "$C_BOLD" "$C_RESET"
      printf '  %sHanya mengirim nama sekolah, jenjang, domain, dan alamat/koordinat.%s\n' "$C_DIM" "$C_RESET"
      printf '  %sTIDAK mengirim data pribadi maupun jumlah siswa/guru.%s\n' "$C_DIM" "$C_RESET"
      printf '  Ikut tampilkan? [Y/n]: '
      read -r tel_answer </dev/tty || tel_answer="y"
    fi
    case "${tel_answer:-y}" in
      [nN]|[nN][oO]|[tT]|[tT][iI][dD][aA][kK]) telemetry_enabled="false" ;;
      *) telemetry_enabled="true" ;;
    esac
  fi

  local image_tag="${SIMSCHOOL_IMAGE_TAG:-latest}"
  if [ -z "${SIMSCHOOL_IMAGE_TAG:-}" ] && [[ "$REF" =~ ^v([0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?)$ ]]; then
    image_tag="${BASH_REMATCH[1]}"
  fi

  cat >"$APP_DIR/.env" <<ENV
COMPOSE_FILE=$compose_file
COMPOSE_PROJECT_NAME=simschool
APP_DOMAIN=$APP_DOMAIN
ACME_EMAIL=$ADMIN_EMAIL
POSTGRES_USER=simschool
POSTGRES_DB=simschool
POSTGRES_PASSWORD=$(random_secret 32)
SESSION_TTL_DAYS=7
PLATFORM_ADMIN_EMAILS=$ADMIN_EMAIL
DEMO_SEED=false
SIMSCHOOL_TELEMETRY_ENABLED=$telemetry_enabled
SIMSCHOOL_IMAGE_TAG=$image_tag
ENV
  printf 'SIMSCHOOL_MODE=%s\n' "$MODE" >>"$APP_DIR/.env"
  if [ "$MODE" = proxy ]; then
    printf 'WEB_BIND=%s\nWEB_PORT=%s\n' "$PROXY_BIND" "$PROXY_PORT" >>"$APP_DIR/.env"
  fi
  umask 022
  ok "Konfigurasi tersimpan (hanya bisa dibaca root)"
}

start_app() {
  step_header 5 "Mengunduh image siap pakai & menjalankan layanan"
  cd "$APP_DIR"
  if [ "${SIMSCHOOL_BUILD_LOCAL:-}" = "true" ] || ! run_step "Mengunduh image Docker SIMSchool" docker compose pull -q; then
    warn "Image siap pakai tidak tersedia; membangun dari kode sumber (5–10 menit)"
    run_step "Membangun image Docker dari sumber" docker compose build || fail "Gagal membangun image Docker"
  fi
  APP_STARTED=1
  run_step "Menyalakan container database, API & web" docker compose up -d || fail "Gagal menyalakan container"
  local start=$SECONDS
  while [ $((SECONDS - start)) -lt 420 ]; do
    progress "Menyiapkan database dan aplikasi" $((SECONDS - start))
    if docker compose exec -T web wget -qO- http://api:4000/api/health >/dev/null 2>&1; then
      progress_done
      ok "Aplikasi berjalan ($((SECONDS - start)) dtk)"
      return 0
    fi
    sleep 1
  done
  progress_done
  fail "Aplikasi belum siap setelah 7 menit. Lihat log: cd $APP_DIR && docker compose logs api"
}

create_school() {
  step_header 6 "Menyiapkan data sekolah & akun admin"
  local marker="$APP_DIR/.installed"
  if [ -f "$marker" ]; then
    ok "Sekolah sudah dibuat sebelumnya"
    return 0
  fi
  info "Membuat sekolah dan akun admin"
  cd "$APP_DIR"
  local modules="${SIMSCHOOL_MODULES:-core,blog,ppdb}"
  if [ "$modules" = "all" ]; then
    modules=$(docker compose exec -T api node --input-type=module -e \
      "const m = await import('./dist/modules/access/permissions/permissions.js'); console.log(m.MODULE_KEYS.join(','));" | tr -d '\r')
  fi
  local args=(--name "$SCHOOL_NAME" --slug "$SCHOOL_SLUG" --timezone "$SCHOOL_TZ"
    --modules "$modules" --admin-email "$ADMIN_EMAIL" --admin-name "$ADMIN_NAME"
    --institution-type "$SCHOOL_LEVEL" --custom-domain "$APP_DOMAIN")
  if [ "$SCHOOL_NPSN" != "-" ]; then args+=(--npsn "$SCHOOL_NPSN"); fi
  CREATE_OUTPUT=$(docker compose exec -T api node dist/cli/create-school.js "${args[@]}")
  date -u +%FT%TZ >"$marker"
}

install_helpers() {
  step_header 7 "Memasang perintah simschool"
  chmod +x "$APP_DIR/deploy/simschool"
  ln -sf "$APP_DIR/deploy/simschool" /usr/local/bin/simschool
  if [ "${ENABLE_AUTO_BACKUP:-n}" = "y" ]; then
    cat >/etc/cron.d/simschool-backup <<CRON
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
30 1 * * * root /usr/local/bin/simschool backup >>/var/log/simschool-backup.log 2>&1
CRON
    chmod 644 /etc/cron.d/simschool-backup
    ok "Backup otomatis tiap hari pukul 01.30 ke $APP_DIR/backups (retensi 7 hari)"
  else
    rm -f /etc/cron.d/simschool-backup
    ok "Perintah simschool terpasang (backup manual: simschool backup)"
  fi
  if [ "$MODE" = caddy ] && command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
    ufw allow 80/tcp >/dev/null
    ufw allow 443 >/dev/null
    ok "Firewall: port 80 dan 443 dibuka"
  fi
}

summary() {
  local password app_version
  password=$(printf '%s\n' "${CREATE_OUTPUT:-}" | sed -n 's/.*Kata sandi sementara: //p' | tr -d '\r')
  app_version=$(git -C "$APP_DIR" describe --tags --always 2>/dev/null || printf 'v%s' "$INSTALLER_VERSION")
  printf '\n%s╭────────────────────────────────────────────────────────╮%s\n' "$C_GREEN" "$C_RESET"
  printf '%s│%s  %s✔ SIMSchool siap dipakai!%s                             %s│%s\n' "$C_GREEN" "$C_RESET" "$C_GREEN" "$C_RESET" "$C_GREEN" "$C_RESET"
  printf '%s╰────────────────────────────────────────────────────────╯%s\n\n' "$C_GREEN" "$C_RESET"
  printf '  Versi terpasang : %s%s%s\n' "$C_GREEN" "$app_version" "$C_RESET"
  printf '  Website sekolah : %shttps://%s%s\n' "$C_CYAN" "$APP_DOMAIN" "$C_RESET"
  printf '  Login staf      : %shttps://%s/login%s\n' "$C_CYAN" "$APP_DOMAIN" "$C_RESET"
  printf '  Portal siswa    : %shttps://%s/portal/login%s\n' "$C_CYAN" "$APP_DOMAIN" "$C_RESET"
  printf '  Email admin     : %s\n' "$ADMIN_EMAIL"
  if [ -n "$password" ]; then
    printf '  Sandi sementara : %s%s%s\n\n' "$C_YELLOW" "$password" "$C_RESET"
    printf '  %sCatat sekarang.%s Sandi ini hanya ditampilkan SEKALI dan wajib diganti saat login pertama.\n' "$C_BOLD" "$C_RESET"
  fi
  printf '\n  Modul bawaan aktif: Data Sekolah, Website Sekolah, SPMB.\n'
  printf '  Modul lain (Keuangan, Absensi, Akademik, CBT, PKL, dll.) dapat diaktifkan di Pengaturan → Modul.\n'
  printf '\n  Perintah berguna:\n'
  printf '    simschool status     cek kondisi aplikasi\n'
  printf '    simschool backup     backup database sekarang\n'
  printf '    simschool update     perbarui ke versi terbaru\n'
  printf '    simschool help       daftar perintah lain\n\n'
  printf '  Hapus total kapan saja: simschool uninstall\n\n'
  if [ "$MODE" = proxy ]; then
    printf '  \033[1;33mLangkah terakhir:\033[0m di reverse proxy server ini, tambahkan\n'
    printf '    %s  ->  http://%s:%s   (HTTPS wajib aktif)\n' "$APP_DOMAIN" "$PROXY_BIND" "$PROXY_PORT"
    printf '  Contoh nginx dan Caddy ada di docs/SELF_HOSTING.md.\n\n'
  elif [[ "$APP_DOMAIN" == *.sslip.io ]]; then
    printf '  Alamat di atas adalah alamat gratis sementara. Setelah sekolah punya domain sendiri,\n'
    printf '  arahkan domain (record A) ke %s lalu jalankan:\n' "${PUBLIC_IP:-IP server ini}"
    printf '    simschool domain sim.namasekolah.sch.id\n\n'
    if [ -n "${PUBLIC_IP:-}" ] && ! hostname -I 2>/dev/null | grep -qw "$PUBLIC_IP"; then
      printf '  \033[1;33mCatatan VM lokal:\033[0m IP publik (%s) tidak terpasang langsung di mesin ini (NAT/DHCP).\n' "$PUBLIC_IP"
      printf '  Jika tidak dapat diakses dari luar, gunakan VPS ber-IP publik atau Cloudflare Tunnel.\n\n'
    fi
  fi
}

on_interrupt() {
  trap - INT TERM
  if [ -n "$CHILD_PID" ]; then kill "$CHILD_PID" 2>/dev/null || true; fi
  if [ -n "$STEP_LOG" ]; then rm -f "$STEP_LOG"; fi
  progress_done
  printf '\n'
  warn "Instalasi dibatalkan, mengembalikan server seperti semula"
  if [ -n "$ROUTE_WRITTEN" ]; then rm -f "$ROUTE_FILE"; fi
  if [ -n "$APP_STARTED" ] && [ ! -f "$APP_DIR/.installed" ]; then
    (cd "$APP_DIR" && docker compose down -v >/dev/null 2>&1) || true
  fi
  ok "Selesai. Jalankan installer lagi kapan saja."
  exit 130
}

normalize_ref() {
  local val="$1"
  if [[ "$val" =~ ^[0-9]+\.[0-9]+\.[0-9]+([.-][0-9A-Za-z.-]+)?$ ]]; then
    printf 'v%s' "$val"
  else
    printf '%s' "$val"
  fi
}

parse_args() {
  local positional_set=""
  while [ "$#" -gt 0 ]; do
    case "$1" in
      -v | --version)
        [ "$#" -ge 2 ] || fail "Opsi $1 membutuhkan nilai versi (contoh: --version 0.1.0-beta.2)"
        REF=$(normalize_ref "$2")
        shift 2
        ;;
      --version=*)
        REF=$(normalize_ref "${1#*=}")
        shift
        ;;
      -h | --help)
        cat <<EOF
Penggunaan: install.sh [versi|branch] [opsi]

Contoh:
  install.sh                    Instal versi rilis bawaan (v$INSTALLER_VERSION)
  install.sh 0.1.0-beta.2       Instal versi tertentu (otomatis ke tag v0.1.0-beta.2)
  install.sh --version main     Instal dari branch main

Opsi:
  -v, --version <versi|branch>  Pilih versi atau branch tertentu
  -h, --help                    Tampilkan bantuan ini
EOF
        exit 0
        ;;
      -*)
        fail "Opsi tidak dikenal: $1 (gunakan --help untuk melihat daftar opsi)"
        ;;
      *)
        [ -z "$positional_set" ] || fail "Argumen berlebih: $1 (gunakan --help untuk bantuan)"
        REF=$(normalize_ref "$1")
        positional_set="1"
        shift
        ;;
    esac
  done
}

main() {
  parse_args "$@"
  trap on_interrupt INT TERM
  banner
  check_system
  install_packages
  collect_input
  preflight_dokploy
  check_dns
  fetch_app
  write_env
  start_app
  setup_dokploy_route
  create_school
  install_helpers
  summary
}

main "$@"
