#!/bin/bash
# Run once as an administrator on the dedicated Linux VPS.
set -euo pipefail

if [[ "$EUID" != 0 || "$#" != 3 ]]; then
    echo '[USAGE] sudo bash provision.sh <domain> <deployment-user> <rendered-caddyfile>' >&2
    exit 2
fi
domain="$1"
account="$2"
rendered="$3"
if [[ ! "$domain" =~ ^[a-z0-9][a-z0-9.-]+\.[a-z][a-z0-9]+$ || "$domain" == *..* ||
      ! "$account" =~ ^[a-z_][a-z0-9_-]{0,30}$ || "$account" == root ]] ||
   ! id "$account" >/dev/null 2>&1 || [[ "$(id -u "$account")" == 0 ]]; then
    echo '[ERROR] Supply the domain and an existing non-root deployment account.' >&2
    exit 1
fi
if id -nG "$account" | grep -Eq '(^| )(sudo|wheel|adm|docker|lxd)( |$)'; then
    echo '[ERROR] Use a dedicated deploy account without privileged groups.' >&2
    exit 1
fi
if [[ ! -f "$rendered" || ! -f /etc/caddy/Caddyfile || ! -x "$(command -v caddy)" ]]; then
    echo '[ERROR] Install Caddy and provide the generated site configuration.' >&2
    exit 1
fi
if ! grep -Fxq "$domain {" "$rendered" || ! grep -Fxq "    root * /srv/preregistration/$domain/site/current" "$rendered"; then
    echo '[ERROR] The generated site configuration does not match the domain.' >&2
    exit 1
fi
# Validate SSH before provisioning. Changes to live SSH/firewall settings are performed separately.
ssh_config="$(sshd -T -C "user=$account,host=$domain,addr=127.0.0.1")"
for setting in "permitrootlogin no" "passwordauthentication no" "kbdinteractiveauthentication no" "pubkeyauthentication yes"; do
    if ! grep -Fxq "$setting" <<< "$ssh_config"; then
        echo "[ERROR] Apply and verify this SSH setting first: $setting" >&2
        exit 1
    fi
done

site="/srv/preregistration/$domain"
install -d -m 0755 -o root -g root /srv/preregistration "$site"
if [[ ! -e "$site/site" && ! -L "$site/site" ]]; then
    install -d -m 0755 -o "$account" -g "$(id -gn "$account")" "$site/site"
elif [[ ! -d "$site/site" || -L "$site/site" || "$(stat -c %u "$site/site")" != "$(id -u "$account")" ]]; then
    echo '[ERROR] The existing site directory has unexpected ownership or type.' >&2
    exit 1
fi

install -d -m 0755 -o root -g root /etc/caddy/preregistration
fragment="/etc/caddy/preregistration/$domain.caddy"
import_line='import /etc/caddy/preregistration/*.caddy'
temp="$(mktemp -d)"
trap 'rm -rf -- "$temp"' EXIT
cp -p /etc/caddy/Caddyfile "$temp/main"
if [[ -f "$fragment" ]]; then cp -p "$fragment" "$temp/fragment"; fi
install -m 0644 -o root -g root "$rendered" "$fragment"
if ! grep -Fxq "$import_line" /etc/caddy/Caddyfile; then
    printf '\n%s\n' "$import_line" >> /etc/caddy/Caddyfile
fi
if ! caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile || ! systemctl reload caddy; then
    cp -p "$temp/main" /etc/caddy/Caddyfile
    if [[ -f "$temp/fragment" ]]; then cp -p "$temp/fragment" "$fragment"; else rm -f -- "$fragment"; fi
    systemctl reload caddy || true
    echo '[ERROR] Restored the previous Caddy configuration. Inspect journalctl -u caddy.' >&2
    exit 1
fi
echo '[OK] Caddy was configured. The deployment account can now publish static files.'
