"""Keep the public audit guide and enquiry routes in sync."""

import re
import unittest
from pathlib import Path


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

    def test_form_starts_inert_and_keeps_the_fallback_local(self):
        page = (SITE / "audit.html").read_text(encoding="utf-8")
        form = page.split("<form data-intake-form>", 1)[1].split("</form>", 1)[0]
        fields = re.findall(r"<(?:textarea|input|button)\b[^>]*>", form)
        self.assertEqual(len(fields), 9)
        for field in fields:
            self.assertIn("disabled data-local-only", field)
        script = (SITE / "site.js").read_text(encoding="utf-8")
        self.assertLess(script.index("event.preventDefault()"), script.index("field.disabled = false"))
        self.assertIn("intakePreview.textContent = body", script)
        self.assertIn("intakePreview.textContent = ''", script)
        self.assertIn("attempt === intakeRevision", script)
        self.assertIn("type=\"reset\"", form)
        self.assertNotIn("innerHTML", script)
