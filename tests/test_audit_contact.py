"""Keep the public audit guide and enquiry routes in sync."""

from pathlib import Path
import re
import unittest


ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "web" / "cinematic-plus"
INBOX = "lucapanay@stewardaxiom.com"


class AuditContactTests(unittest.TestCase):
    def test_review_routes_use_the_business_inbox(self):
        guide = (ROOT / "docs" / "AI_AGENT_RELIABILITY_AUDIT.md").read_text(encoding="utf-8")
        home = (SITE / "index.html").read_text(encoding="utf-8")
        script = (SITE / "site.js").read_text(encoding="utf-8")
        form = (SITE / "audit.html").read_text(encoding="utf-8")
        self.assertIn(f"mailto:{INBOX}", guide)
        self.assertIn(f"const intakeRecipient = '{INBOX}';", script)
        self.assertIn(INBOX, form)
        links = re.findall(r'mailto:([^?"\s]+)', home)
        self.assertEqual(links, [INBOX, INBOX])
        for source in (guide, home, script, form):
            self.assertNotIn("@gmail.com", source.lower())
