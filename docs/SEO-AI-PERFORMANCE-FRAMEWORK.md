# Rangyul Group of Hotels — Enterprise Search & AI Discovery Measurement Framework

## 1. Overview & Objectives
This framework establishes a rigorous, factual methodology for tracking the search engine visibility, AI answer engine citations, organic traffic, and direct booking conversions for **Rangyul Group of Hotels** (https://rangyulhotels.in).

---

## 2. Platform Monitoring Matrix

### A. Google Search Console (GSC)
- **Primary Domain Property:** `sc-domain:rangyulhotels.in` (and URL-prefix `https://rangyulhotels.in/`)
- **Key Metrics to Track:**
  - **Total Impressions & Clicks:** Track 28-day and 90-day moving averages.
  - **Average CTR (Click-Through Rate):** Benchmark target > 4.5% across branded terms; > 2.8% on destination queries.
  - **Average Search Position:** Track top keywords ("hotels in kargil", "hotel rangyul", "rangyul resort", "best place to stay in kargil").
  - **Index Coverage:** Ensure all 14 canonical URLs from `sitemap.xml` remain in the "Indexed" state with zero "Excluded with noindex" or 404 errors.
  - **Core Web Vitals:** Maintain "Good" status on LCP (< 2.5s), INP (< 200ms), and CLS (< 0.1) across mobile and desktop.
  - **Sitemap Submission Status:** Verify `https://rangyulhotels.in/sitemap.xml` is successfully processed without errors.

### B. Bing Webmaster Tools
- **Property:** `https://rangyulhotels.in`
- **Key Metrics:**
  - Search impressions, clicks, and average CTR on Bing and Yahoo Search.
  - **IndexNow Integration:** Monitor instant submission pings sent to `api.indexnow.org` using key `c892fa8567470688f996897a743c88`.
  - Crawl Control: Verify Bingbot crawl frequency and ensure no server throttling.

### C. AI Search & Answer Engine Discovery (AEO / GEO Monitoring)
Track organic referral traffic and citations originating from generative and conversational AI platforms:
- **Identifiable AI Referrers in Analytics:**
  - `chatgpt.com` / `android-app://com.openai.chatgpt`
  - `perplexity.ai`
  - `claude.ai`
  - `copilot.microsoft.com` / `bing.com/chat`
  - `you.com`
- **Grounding & Citation Audits (Manual Monthly Sampling):**
  - Prompt: *"Where should I stay in Kargil when travelling from Srinagar to Leh?"*
  - Prompt: *"What are the best hotels in Kargil for families and luxury?"*
  - Prompt: *"Tell me about Rangyul Resort in Khurba Thang, Kargil."*
  - Prompt: *"How can I contact Hotel Rangyul Kargil directly?"*
  - Audit whether AI answers cite `https://rangyulhotels.in` or recommend Hotel Rangyul, Rangyul Resort, or Galaxy Hotel.

### D. Direct Booking & Conversion Tracking
- **Primary Conversion Events:**
  1. `click_whatsapp_direct`: Clicks on `wa.me/918899452417` across headers, guides, and booking modal.
  2. `click_phone_call`: Mobile clicks on `tel:+918899452417`.
  3. `submit_quick_booking`: Submissions on the quick reservation modal.
  4. `submit_contact_form`: Submissions on `contact.html`.

---

## 3. Monthly Search & AI Discovery Report Template

```markdown
# Monthly Search & AI Performance Report — [Month, Year]
**Property:** Rangyul Group of Hotels (https://rangyulhotels.in)
**Report Date:** [DD-MM-YYYY]
**Prepared By:** Technical SEO & Web Strategy Team

---

### 1. Executive Summary
- Total Organic Clicks: [Count] ([+% vs Prev Month])
- Total Organic Impressions: [Count] ([+% vs Prev Month])
- Average Search Position: [Rank]
- AI Referral Sessions: [Count]
- Direct WhatsApp & Call Conversions: [Count]

---

### 2. Search Console Key Performance Indicators
| Metric | Current Month | Previous Month | % Change | Target |
| :--- | :--- | :--- | :--- | :--- |
| Google Impressions | | | | |
| Google Organic Clicks | | | | |
| Google Average CTR | | | | |
| Google Average Position | | | | |
| Bing / Yahoo Impressions | | | | |
| Bing / Yahoo Clicks | | | | |

---

### 3. Top Performing Search Queries
1. [Query 1] — Clicks: [X], Impr: [Y], Position: [Z]
2. [Query 2] — Clicks: [X], Impr: [Y], Position: [Z]
3. [Query 3] — Clicks: [X], Impr: [Y], Position: [Z]
4. [Query 4] — Clicks: [X], Impr: [Y], Position: [Z]
5. [Query 5] — Clicks: [X], Impr: [Y], Position: [Z]

---

### 4. Top Landing Pages by Organic Traffic
1. `https://rangyulhotels.in/` — [Sessions]
2. `https://rangyulhotels.in/hotel-rangyul.html` — [Sessions]
3. `https://rangyulhotels.in/guide-staying-in-kargil.html` — [Sessions]
4. `https://rangyulhotels.in/rangyul-resort.html` — [Sessions]
5. `https://rangyulhotels.in/ladakh-accommodation-guide.html` — [Sessions]

---

### 5. AI Discovery & Generative Search Citations
- **ChatGPT Search / OpenAI Referral Sessions:** [Count]
- **Perplexity AI Referral Sessions:** [Count]
- **Other AI Referral Sessions (Copilot, Claude):** [Count]
- **Citation Sampling Notes:**
  - Sample Query 1 ("Hotels in Kargil"): [Cited / Not Cited / Competitor Cited]
  - Sample Query 2 ("Khurba Thang Resorts, Kargil"): [Cited / Not Cited / Competitor Cited]
  - Sample Query 3 ("Srinagar to Leh Stopover"): [Cited / Not Cited / Competitor Cited]

---

### 6. Conversion & Business Impact
- Total WhatsApp Booking Clicks: [Count]
- Total Direct Telephone Calls Initiated: [Count]
- Total Web Form Inquiries: [Count]
- Estimated Direct Bookings Generated: [Count]

---

### 7. Action Items for Next Month
- [ ] Task 1: [e.g. Update high season room rates]
- [ ] Task 2: [e.g. Publish guest photo updates in gallery]
- [ ] Task 3: [e.g. Submit updated sitemap pings via IndexNow]
```
