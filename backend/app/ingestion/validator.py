"""
SkillBridge Lanka AI — URL Safety Validator & HTML Sanitizer

Owner: Member 4 (Proof, Career & Data Ingestion).
Prevents SSRF, blocks private/loopback/link-local destinations,
enforces HTTPS-only remote fetches, and strips unsafe HTML elements.
"""

from __future__ import annotations

import ipaddress
import re
import socket
from typing import Tuple
from urllib.parse import urlparse

from bs4 import BeautifulSoup

MAX_HTML_BYTES = 512 * 1024  # 512 KB strict limit
MAX_REDIRECTS = 3
FETCH_TIMEOUT_SECONDS = 8.0
ALLOWED_CONTENT_TYPES = ("text/html", "text/plain", "application/xhtml+xml")

# Carrier-grade NAT (RFC 6598). Not publicly routable, but Python's
# `is_private` returns False for it, so it is blocked explicitly.
_CGNAT_NETWORK = ipaddress.ip_network("100.64.0.0/10")


class URLSecurityError(ValueError):
    """Raised when a URL violates HTTPS-only or SSRF/private-network rules."""


class URLResolutionError(ValueError):
    """Raised when a public hostname cannot be resolved in the current environment."""


def validate_public_https_url(raw_url: str) -> str:
    """
    Validate that a URL is HTTPS and resolves exclusively to public routable IPs.
    Raises URLSecurityError for disallowed schemes or private/internal addresses.
    Raises URLResolutionError if DNS lookup fails.
    """
    url = raw_url.strip()
    parsed = urlparse(url)

    if parsed.scheme != "https" or not parsed.hostname:
        raise URLSecurityError("Only valid public HTTPS URLs are permitted.")

    if parsed.username or parsed.password:
        raise URLSecurityError("URLs containing embedded credentials are not permitted.")

    host = parsed.hostname.lower().rstrip(".")
    if (
        host in {"localhost", "127.0.0.1", "::1", "0.0.0.0"}
        or host.endswith(".localhost")
        or host.endswith(".local")
        or host.endswith(".internal")
    ):
        raise URLSecurityError("Private, loopback, or internal hostnames are not permitted.")

    # Direct IP literal check before DNS.
    # NOTE: parse first, assert afterwards. URLSecurityError subclasses
    # ValueError, so asserting inside the try block would swallow the error.
    try:
        literal_ip = ipaddress.ip_address(host)
    except ValueError:
        literal_ip = None

    if literal_ip is not None:
        _assert_public_ip(literal_ip)
        return url

    try:
        infos = socket.getaddrinfo(host, parsed.port or 443, type=socket.SOCK_STREAM)
    except socket.gaierror as exc:
        raise URLResolutionError(
            "Could not resolve hostname. Please paste the job description text instead."
        ) from exc

    if not infos:
        raise URLResolutionError("Hostname did not resolve to any address.")

    for info in infos:
        ip_str = str(info[4][0]).split("%", 1)[0]  # strip IPv6 scope id, e.g. fe80::1%eth0
        _assert_public_ip(ipaddress.ip_address(ip_str))

    return url


def _assert_public_ip(ip_obj: ipaddress.IPv4Address | ipaddress.IPv6Address) -> None:
    # Unwrap IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1) so the IPv4 rules apply.
    if isinstance(ip_obj, ipaddress.IPv6Address) and ip_obj.ipv4_mapped is not None:
        ip_obj = ip_obj.ipv4_mapped

    if (
        not ip_obj.is_global
        or ip_obj.is_private
        or ip_obj.is_loopback
        or ip_obj.is_link_local
        or ip_obj.is_reserved
        or ip_obj.is_multicast
        or ip_obj.is_unspecified
        or (isinstance(ip_obj, ipaddress.IPv4Address) and ip_obj in _CGNAT_NETWORK)
    ):
        raise URLSecurityError(
            "URL resolves to a restricted private, loopback, or internal network address."
        )


def is_allowed_content_type(content_type_header: str) -> bool:
    ct = (content_type_header or "").split(";")[0].strip().lower()
    return ct in ALLOWED_CONTENT_TYPES


def extract_clean_text_from_html(html: str, max_chars: int = 6000) -> Tuple[str, str]:
    """
    Strip scripts/styles/navigation and return (page_title, clean_readable_text).
    All returned text must be treated strictly as untrusted data.
    """
    soup = BeautifulSoup(html, "html.parser")

    for tag in soup(["script", "style", "noscript", "iframe", "svg", "nav", "footer", "form"]):
        tag.decompose()

    title = ""
    h1 = soup.find("h1")
    if h1 and h1.get_text(strip=True):
        title = h1.get_text(" ", strip=True)
    elif soup.title and soup.title.string:
        title = soup.title.string.strip()

    main_container = soup.find("main") or soup.find("article") or soup.body or soup
    raw_text = main_container.get_text("\n", strip=True)
    lines = [re.sub(r"\s+", " ", ln).strip() for ln in raw_text.splitlines()]
    clean_text = "\n".join(ln for ln in lines if len(ln) >= 3)[:max_chars]

    return title[:180], clean_text