#!/bin/bash
# Baqer Sniper MT5 host: MetaTrader 5 under Wine, one terminal per customer with the Baqer Sniper EA.
# Run once as root on a fresh Ubuntu 24.04 server:   HOST_SECRET=xxxx bash install.sh
set -euo pipefail
APP="${APP:-https://baqersniper.pages.dev}"
[ -n "${HOST_SECRET:-}" ] || { echo "HOST_SECRET missing"; exit 1; }
export DEBIAN_FRONTEND=noninteractive
mkdir -p /opt/bs/acc && cd /opt/bs
exec > >(tee -a /opt/bs/install.log) 2>&1
echo "== $(date) install start"
# 2 GB swap: terminals are light but Wine start-up peaks
if [ ! -f /swapfile ]; then fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab; fi
dpkg --add-architecture i386
apt-get update -y
apt-get install -y wine wine64 wine32:i386 xvfb xauth python3 python3-cryptography curl cabextract procps
export WINEPREFIX=/opt/bs/wine WINEDEBUG=-all WINEDLLOVERRIDES="mscoree,mshtml="
xvfb-run -a wineboot -i || true
wine reg add 'HKCU\Software\Wine' /v Version /d win10 /f || true
BASE="$WINEPREFIX/drive_c/Program Files/MetaTrader 5"
if [ ! -f "$BASE/terminal64.exe" ]; then
  curl -fsSL -o /opt/bs/mt5setup.exe https://download.mql5.com/cdn/web/metaquotes.software.corp/mt5/mt5setup.exe
  (xvfb-run -a wine /opt/bs/mt5setup.exe /auto &) 
  for i in $(seq 1 120); do [ -f "$BASE/terminal64.exe" ] && break; sleep 5; done
  sleep 20; wineserver -k || true
fi
[ -f "$BASE/terminal64.exe" ] || { echo "MT5 install failed"; exit 1; }
# the EA, compiled once in the base install
curl -fsSL -o "$BASE/MQL5/Experts/BaqerSniperEA.mq5" "$APP/ea/BaqerSniperEA.mq5"
xvfb-run -a wine "$BASE/MetaEditor64.exe" /compile:"C:\\Program Files\\MetaTrader 5\\MQL5\\Experts\\BaqerSniperEA.mq5" /log || true
sleep 3; wineserver -k || true
[ -f "$BASE/MQL5/Experts/BaqerSniperEA.ex5" ] || echo "WARNING: EA not compiled yet (agent retries)"
curl -fsSL -o /opt/bs/agent.py "$APP/host/agent.py"
cat > /etc/systemd/system/bs-agent.service <<UNIT
[Unit]
Description=Baqer Sniper MT5 host agent
After=network-online.target
[Service]
Environment=HOST_SECRET=$HOST_SECRET
Environment=APP=$APP
ExecStart=/usr/bin/python3 /opt/bs/agent.py
Restart=always
RestartSec=10
[Install]
WantedBy=multi-user.target
UNIT
chmod 600 /etc/systemd/system/bs-agent.service
systemctl daemon-reload && systemctl enable --now bs-agent
echo "== $(date) install done"
