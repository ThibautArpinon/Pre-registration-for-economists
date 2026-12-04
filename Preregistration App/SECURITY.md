# Security and data protection

## Local edition and macOS launchers

The local web server binds to `127.0.0.1`. Its project API requires a fresh
random session key supplied in the private link printed at startup.
The browser removes the key from the address bar after reading it and keeps
it for the current tab. The server checks the request origin, forbids framing
and serves the bundled browser code under a Content Security Policy with
hashes for the embedded script and stylesheet. The application stores files
inside the selected project directory and does not send drafts to a hosted
service. Treat the private editor link as a credential.

`Start.command` and `Start.cmd` are readable source. On macOS, the launcher
offers to fetch the Python.org installer only when it detects no suitable
installation and no older interpreter. With your consent it checks the
published package hash and asks macOS to validate the installer before opening
it. On Windows the optional installation uses Windows Package Manager.
The archive itself is not signed or notarized. The README documents a manual
start using an existing Python installation.

## What the public edition processes

Drafts are saved in the current browser profile. Drafts, exports and uploaded
draft JSON files are processed by the editor in the browser. The VPS receives
normal website requests, including connection information needed to serve the
site. The static site does not provide accounts, analytics, a registry
integration or server-side draft storage. The Caddy configuration does not
enable site access logging. System, network, security or provider logs may
still hold IP addresses and related connection information.

Caddy enforces HTTPS, a restrictive Content Security Policy, frame protection
and a short allowlist of public routes. Web pages and scripts are distributed
without external libraries. Keep the hosting account and the deployment key
restricted. A person who can replace the hosted JavaScript can change how it
handles browser drafts. Review changes before deploying them, apply OS, Caddy
and OpenSSH security updates, and periodically review SSH access, certificate
renewal, incident response and rollback procedures.

## Institutional review

The site configuration is a technical baseline. Before opening the service,
the institution operating it and its Data Protection Officer should validate
the actual processing, public privacy notice, hosting location and contractual
arrangements, legal basis, diagnostic logging and retention, contacts and
procedures for exercising rights and reporting incidents. Assess with them
whether a processor agreement or a data protection impact assessment applies.
Review applicable rules on terminal storage, including any strictly necessary
storage exemption, and consult the ethics committee when the research protocol
or institution requires it. Give users a way to export or erase their drafts
from the browser, and avoid entering participant-level data in the protocol
editor. Local folders and files remain subject to the institution's storage
and access policies. Use an institutional contact in the deployment
configuration.

Automated deployment checks cover selected HTTP behaviour and artifact
integrity. They complement operational review of the real VPS, DNS and
firewall settings. Report suspected security issues privately to the
institutional contact listed in the hosted privacy notice.

[CNIL guidance on website security](https://www.cnil.fr/fr/securite-securiser-les-sites-web) ·
[GDPR, including Articles 28 and 32](https://eur-lex.europa.eu/eli/reg/2016/679/oj) ·
[Caddy automatic HTTPS](https://caddyserver.com/docs/automatic-https)
