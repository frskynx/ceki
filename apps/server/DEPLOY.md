# Deploy Ceki server (M9)

The server uses Node 24, Fastify 5, and a local SQLite database. It listens only on `127.0.0.1`; expose HTTPS through Cloudflare Tunnel or Caddy, never by publishing port `8787` directly.

## Oracle Cloud Always Free

1. Create an Ubuntu LTS Ampere A1 VM within the Always Free limits. Use Cloudflare Tunnel without public inbound ports, or open only SSH and HTTPS for Caddy. Do not open `8787` publicly.
2. Install Node 24 LTS and create the service account and directories:

   ```sh
   sudo useradd --system --home /opt/ceki --create-home --shell /usr/sbin/nologin ceki
   sudo install -d -o ceki -g ceki -m 0750 /opt/ceki /var/lib/ceki
   sudo install -d -o ceki -g ceki -m 0700 /var/backups/ceki
   sudo install -d -o root -g ceki -m 0750 /etc/ceki
   ```

3. Check out branch `mobile` into `/opt/ceki`, then run `npm ci` and `npm run build` from the repository root as `ceki`.
4. Create `/etc/ceki/ceki.env`, owned by `root:ceki` and mode `0640`:

   ```ini
   NODE_ENV=production
   PORT=8787
   CEKI_BIND_HOST=127.0.0.1
   DATA_DIR=/var/lib/ceki
   BACKUP_DIR=/var/backups/ceki
   GOOGLE_CLIENT_ID=your-public-google-oauth-client-id
   ```

   The server verifies Google ID tokens against Google JWKS. Do not put a client secret in the APK or this file unless a separately approved code-exchange flow is introduced; M9 does not use one.
5. Install `/etc/systemd/system/ceki.service`:

   ```ini
   [Unit]
   Description=Ceki v2 server
   After=network-online.target
   Wants=network-online.target

   [Service]
   Type=simple
   User=ceki
   Group=ceki
   WorkingDirectory=/opt/ceki
   EnvironmentFile=/etc/ceki/ceki.env
   ExecStart=/usr/bin/node /opt/ceki/apps/server/dist/main.js
   Restart=always
   RestartSec=3
   NoNewPrivileges=true
   PrivateTmp=true
   ProtectSystem=strict
   ProtectHome=true
   ReadWritePaths=/var/lib/ceki /var/backups/ceki
   UMask=0077

   [Install]
   WantedBy=multi-user.target
   ```

6. Enable it and verify local health:

   ```sh
   sudo systemctl daemon-reload
   sudo systemctl enable --now ceki
   curl -fsS http://127.0.0.1:8787/api/health
   sudo journalctl -u ceki -n 100 --no-pager
   ```

   Health returns `{"ok":true}` only when SQLite can be queried.
7. For Cloudflare Tunnel, route the hostname to `http://127.0.0.1:8787`. For Caddy, use a site block such as:

   ```caddyfile
   ceki.example.com {
       reverse_proxy 127.0.0.1:8787
   }
   ```

   Keep the tunnel/proxy as the only public path to the app.

## Daily SQLite backup

`npm run backup --workspace @ceki/server` runs `VACUUM INTO`, writes a `0600` SQLite snapshot using an atomic rename, and retains the newest seven snapshots in `BACKUP_DIR`. Install a root-owned `/etc/systemd/system/ceki-backup.service`:

```ini
[Unit]
Description=Back up the Ceki SQLite database
After=ceki.service

[Service]
Type=oneshot
User=ceki
Group=ceki
WorkingDirectory=/opt/ceki
EnvironmentFile=/etc/ceki/ceki.env
ExecStart=/usr/bin/npm run backup --workspace @ceki/server
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/var/backups/ceki
UMask=0077
```

And `/etc/systemd/system/ceki-backup.timer`:

```ini
[Unit]
Description=Daily Ceki database backup

[Timer]
OnCalendar=daily
Persistent=true
RandomizedDelaySec=20m

[Install]
WantedBy=timers.target
```

Enable with `sudo systemctl daemon-reload && sudo systemctl enable --now ceki-backup.timer`; inspect `systemctl list-timers ceki-backup.timer` and check available disk space. A database migration takes a pre-migration snapshot when an existing schema needs upgrading. Keep backups on storage separate from the live SQLite file where possible.

## Updates and GCP fallback

For updates, deploy the approved `mobile` revision, run `npm ci` and `npm run build`, then `sudo systemctl restart ceki`; confirm `/api/health` and logs before considering the update complete. Back up `/var/lib/ceki` before manual restore and stop the service before replacing database files.

The fallback is a Google Cloud e2-micro VM in an Always Free US region. Use the same Node 24, systemd, loopback binding, data/backup directories, and health check. Prefer Cloudflare Tunnel on the small VM, watch memory and egress limits, and never serve APKs from the VM; APK distribution remains on GitHub Releases.

## Local smoke check

Use a disposable directory, not the repository's `data/` directory:

```sh
DATA_DIR=/tmp/ceki-m9-smoke PORT=8787 CEKI_BIND_HOST=127.0.0.1 npm run dev:server
```

In another terminal, run `curl -fsS http://127.0.0.1:8787/api/health`, then stop the server and remove only that temporary directory.
