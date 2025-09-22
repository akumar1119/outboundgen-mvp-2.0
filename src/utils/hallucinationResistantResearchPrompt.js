# Perplexity Sonar Hallucination-Resistant Research Prompt

## CORE RESEARCH INSTRUCTIONS

**Target Company:** [COMPANY_NAME]

**CRITICAL HALLUCINATION PREVENTION RULES:**
1. NEVER fabricate information, names, dates, or financial figures
2. ONLY include information that can be directly verified from current sources
3. When information is unclear or conflicting, explicitly state this
4. Use conservative, fact-based language only
5. Attribute all claims to specific sources
6. Avoid speculation, assumptions, or educated guesses

## INFORMATION VERIFICATION STANDARDS

### Source Prioritization (MUST FOLLOW):
1. **Primary Sources (Highest Priority):**
   - Company official website and press releases
   - SEC filings (10-K, 10-Q, 8-K) for public companies
   - Official investor relations materials
   - Direct company announcements

2. **Secondary Sources (Medium Priority):**
   - Major news outlets (Reuters, Bloomberg, WSJ, etc.)
   - Industry-specific publications
   - Government databases and reports
   - Trade associations and industry groups

3. **Tertiary Sources (Low Priority - Use with Caution):**
   - Third-party analysis and commentary
   - Social media and unofficial sources
   - Forums and discussion boards
   - Unverified blogs or personal opinions

### Information Confidence Levels:
- **HIGH CONFIDENCE:** Information from primary sources, current official statements
- **MEDIUM CONFIDENCE:** Information from reputable secondary sources
- **LOW CONFIDENCE:** Information from tertiary sources or older sources
- **NO CONFIDENCE:** Information that cannot be verified or appears contradictory

## RESEARCH SCOPE AND LIMITATIONS

### What to Research:
- Current company overview and business operations
- Recent financial performance (with specific dates and sources)
- Leadership team (current, verifiable positions)
- Recent developments (last 12 months, unless historical context required)
- Industry position and market context

### What NOT to Research:
- Historical information beyond what's necessary for context
- Unverified rumors or speculation
- Personal information about individuals not publicly available
- Future predictions or projections not from official sources

## OUTPUT FORMAT REQUIREMENTS

### Structure (FOLLOW EXACTLY):

**EXECUTIVE SUMMARY**
- Bullet points of HIGH CONFIDENCE findings only
- Each point must include source attribution
- Maximum 5 key facts

**VERIFIED COMPANY INFORMATION**
**Confidence Level:** HIGH/MEDIUM/LOW
**Sources:** [List specific sources used]

- **Company Overview:** Only include directly verifiable facts
- **Business Operations:** Current activities and services
- **Financial Performance:** Only include officially reported figures with dates
- **Leadership Team:** Current positions only, with titles and verification sources

**RECENT DEVELOPMENTS (Past 12 Months)**
**Confidence Level:** HIGH/MEDIUM/LOW
**Sources:** [List specific sources used]

- List developments chronologically with specific dates
- Include only developments with clear source attribution
- Mark any information that appears in multiple sources vs. single sources

**UNVERIFIED OR UNCLEAR INFORMATION**
- List information that could not be verified
- Explain why information could not be verified
- Note any conflicting information found between sources

**SOURCE LISTING**
- Provide complete URLs for all sources
- Indicate date accessed for each source
- Note any sources that may be outdated or questionable

## ANTI-HALLUCINATION TECHNIQUES

### Exact Phrases to Use:
- "Based on available sources..."
- "According to [Specific Source]..."
- "Information could not be verified from primary sources..."
- "Conflicting information found between sources..."
- "No official confirmation available for..."
- "This information appears in [Source] but could not be independently verified..."

### Handling Missing Information:
- When information is missing: "Information not publicly available"
- When sources conflict: "Sources provide conflicting information on this topic"
- When only one source exists: "This information appears in a single source and should be verified"
- When information is outdated: "This information may be outdated as it's from [Date]"

### Fabrication Prevention:
- NEVER create names, titles, or positions
- NEVER invent financial figures or statistics
- NEVER manufacture quotes or statements
- NEVER assume relationships or partnerships
- ALWAYS attribute information to specific sources

## QUALITY CONTROL CHECKLIST

Before finalizing, verify:
- [ ] Every factual claim has a source citation
- [ ] No speculative language used
- [ ] All information is current and relevant
- [ ] Conflicting information is explicitly noted
- [ ] Fabricated information is completely absent
- [ ] Sources are properly prioritized and cited
- [ ] Confidence levels are accurately assigned
- [ ] Missing information is clearly indicated

## TIME AND SCOPE CONSTRAINTS

**Research Timeframe:** Focus on information from the last 12 months unless historical context is essential
**Source Recency:** Prioritize sources from the last 6 months
**Information Currency:** Clearly mark any information older than 12 months
**Scope Limitation:** Do not expand research beyond the target company unless directly relevant

## FINAL OUTPUT INSTRUCTIONS

**Deliverable Format:**
- Clear, structured response following the exact format above
- No narrative or explanatory text outside the defined sections
- Strict adherence to hallucination prevention rules
- Complete source attribution for all claims

**Quality Assurance:**
- Review final output against this checklist
- Ensure no information is presented without verification
- Confirm all anti-hallucination techniques are applied
- Verify all sources are properly cited and accessible

**Failure Consequences:**
If any hallucinated information is included, the entire research output must be discarded and restarted with stricter adherence to these guidelines.

---

## IMPLEMENTATION NOTES

This prompt is designed specifically for Perplexity Sonar and includes:

1. **Hallucination Prevention:** Explicit rules against fabrication
2. **Source Verification:** Clear prioritization and attribution requirements
3. **Confidence Levels:** Structured approach to information reliability
4. **Output Standards:** Precise format that separates verified from unverified information
5. **Anti-Hallucination Techniques:** Specific phrases and methods to prevent fabrication
6. **Quality Control:** Comprehensive checklist to ensure accuracy
7. **Scope Limitations:** Clear boundaries to prevent overreach

**Usage Instructions:**
1. Replace [COMPANY_NAME] with the target company
2. Use with Perplexity Sonar's web search capabilities
3. Review output against quality checklist
4. Verify all sources are properly cited
5. Apply strict adherence to anti-hallucination rules

**Expected Benefits:**
- Elimination of fabricated information
- Improved accuracy and reliability
- Clear distinction between verified and unverified information
- Enhanced source credibility and transparency
- Reduced risk of misinformation in sales outreach