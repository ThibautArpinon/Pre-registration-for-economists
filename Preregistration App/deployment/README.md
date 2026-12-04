# Deploy the browser-only edition on a VPS

The VPS serves the public landing page, primary and deviations editors, their
static assets, a privacy notice and a release manifest. Python is
used for release management over SSH. Caddy serves the website, obtains and
renews the public TLS certificate through Let's Encrypt, and redirects HTTP to
HTTPS. The editor's project API and the local projects directory stay on users'
computers. See [Security and data protection](../SECURITY.md) for the limits of
this configuration.

The site has no sign-in or access restriction: anyone with the public URL can
open and use the editors. Drafts remain in each visitor's browser profile.

## Before the first deployment

1. Confirm the [template rights](../TEMPLATE-RIGHTS.md) and complete your
   institution's review of the planned public service. Obtain a dedicated Linux
   VPS running a maintained Debian or Ubuntu release, Python 3 and the
   [Caddy system service](https://caddyserver.com/docs/install#debian-ubuntu-raspbian).
2. In your DNS panel, point a dedicated hostname such as `prereg.example.org`
   to the VPS IPv4 address. Add an IPv6 record only when it routes to this VPS.
   Expose TCP 80 and 443 for web access and ACME validation. Restrict SSH to an
   administrative IP range or VPN where practical. The firewall is managed in
   OVHcloud and on the server. Confirm you can reach the console before changing
   access policies.
3. Set up a dedicated non-root deployment account with an SSH public key and no
   `sudo` or privileged group membership. Keep a separate administrator account.
   Configure `PermitRootLogin no`, `PasswordAuthentication no`,
   `KbdInteractiveAuthentication no` and `PubkeyAuthentication yes`. Validate
   with `sudo sshd -t` and check the effective configuration for the deployment
   account and its actual source address. Keep the first session open while you
   confirm you can open a second key-authenticated session. Compare your
   host-key fingerprint with the one displayed separately in the trusted VPS
   console before saving it in `known_hosts`.
   [OVHcloud access guidance](https://help.ovhcloud.com/csm/en-sg-dedicated-servers-root-password?id=kb_article_view&sysparm_article=KB0043310)

## Configure the app and Caddy

Run the command for your system from the repository folder.

| Operation | macOS Terminal | Windows PowerShell |
| --- | --- | --- |
| Configure | `./Start.command deploy configure` | `.\Start.cmd deploy configure` |
| Local checks | `./Start.command deploy check` | `.\Start.cmd deploy check` |
| Publish or update | `./Start.command deploy publish` | `.\Start.cmd deploy publish` |
| Restore the previous release | `./Start.command deploy rollback` | `.\Start.cmd deploy rollback` |

With Python installed, use the same commands as `python3 deploy.py configure`
on macOS and `py -3 deploy.py configure` on Windows. On Windows, enable the
OpenSSH client if `ssh` and `scp` are unavailable. Load a passphrase-protected
key into your local SSH agent when using non-interactive deployment.

The configuration prompts for the public DNS name, SSH host and port,
deployment account, ACME contact, and institutional privacy notice. It writes
the local configuration to `deployment/config.json` and generates a Caddy
configuration and privacy preview under `deployment/operator/`. These paths
are excluded from Git. The privacy notice is regenerated from the configuration
on each deployment.

As a **one-time step**, copy `deployment/provision.sh` and the generated
`deployment/operator/Caddyfile` to your VPS administrator's home directory
using `scp`. The two files have distinct names. In the example below, replace
the server, administrator and port with your values.

```sh
scp -P 22 deployment/provision.sh deployment/operator/Caddyfile admin@203.0.113.10:
ssh -p 22 admin@203.0.113.10
```

In that Linux SSH session, replace the example hostname and deployment account.

```sh
sudo bash ~/provision.sh prereg.example.org preregdeploy ~/Caddyfile
```

The provisioning script checks effective SSH settings, prepares the site's
directory and imports the site configuration into Caddy. It validates the
configuration before reloading the service and restores the previous
configuration if validation or reload fails. Review the generated site
configuration before running the privileged step. Use a dedicated hostname and
give Caddy ownership of its TLS configuration and certificate storage. See
[Caddy automatic HTTPS](https://caddyserver.com/docs/automatic-https).

## Update and verify a release

From macOS or Windows, run **publish** after editing the application. The tool
runs available local tests, builds the browser-only edition, and transfers the
allowlisted public files over host-key-verified SSH. It hashes the release and
switches it into service by changing a symlink. It then verifies HTTPS, the
HTTP redirect, key security headers, file checksums and the rejection of
unexpected routes and methods. A failed check after activation attempts to
restore the previous release. Deployment retains earlier release folders on the
VPS. Set a retention routine after confirming active and previous releases.

If a connection drops during activation, check the deployed release via
`https://<domain>/release.json` and your VPS before retrying. If certificate
issuance is delayed, inspect `sudo journalctl -u caddy` and confirm DNS and
firewall settings. An existing site continues serving its previous release
when the update is rolled back.

Ordinary content changes require only **publish**. If the hostname or Caddy
configuration changes, run **configure** and repeat the one-time provisioning
step for the new configuration.
