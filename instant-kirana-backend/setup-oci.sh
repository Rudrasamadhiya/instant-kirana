#!/bin/bash
# ─────────────────────────────────────────────────────────────
# Instant Kirana — One-time OCI VM Setup
# Run this ONCE on a fresh Oracle Cloud Ubuntu 22.04 ARM VM
# ─────────────────────────────────────────────────────────────
set -e

echo "=== [1/6] System update ==="
sudo apt-get update -y && sudo apt-get upgrade -y

echo "=== [2/6] Install Docker ==="
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
sudo systemctl enable docker
sudo systemctl start docker

echo "=== [3/6] Install Docker Compose plugin ==="
sudo apt-get install -y docker-compose-plugin git

echo "=== [4/6] Open firewall ports ==="
# OCI requires opening ports in both the OS firewall AND the OCI Security List
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80  -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save

echo "=== [5/6] Clone repository ==="
echo ""
echo "  Paste your GitHub repo URL:"
read REPO_URL
git clone "$REPO_URL" ~/instant-kirana-backend
cd ~/instant-kirana-backend

echo "=== [6/6] Set up .env files ==="
echo ""
echo "  You need to fill in .env for each service."
echo "  Copy from .env.example and paste your keys:"
echo ""
for svc in auth-service store-service product-service order-service notification-service earnings-service media-service; do
  if [ -f "$svc/.env.example" ]; then
    cp "$svc/.env.example" "$svc/.env"
    echo "  Created $svc/.env — edit it now with: nano $svc/.env"
  fi
done

echo ""
echo "────────────────────────────────────────────────"
echo "  Setup complete!"
echo ""
echo "  Next steps:"
echo "  1. Fill in each service's .env file with your real API keys"
echo "     nano auth-service/.env"
echo "     nano store-service/.env"
echo "     ... (repeat for all 7 services)"
echo ""
echo "  2. Start all services:"
echo "     docker compose up -d --build"
echo ""
echo "  3. Check logs:"
echo "     docker compose logs -f"
echo ""
echo "  4. Add SSL (after pointing your domain to this VM's IP):"
echo "     sudo apt-get install certbot"
echo "     sudo certbot certonly --standalone -d your-domain.com"
echo "     # copy certs to nginx/ssl/ and uncomment HTTPS block in nginx.conf"
echo "────────────────────────────────────────────────"
echo ""
echo "  LOG OUT AND BACK IN for docker group to take effect:"
echo "  exit"
