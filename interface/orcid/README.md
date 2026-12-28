# PortusInquisitio™ · Research and ORCID

[Download Inquisitio.html](https://github.com/portussophia/portussophia-inquisitio/raw/refs/heads/main/interface/orcid/Inquisitio.html) · [View source](Inquisitio.html) · [Citation policy, especially §§7–8](../../CITATION_POLICY.md)

This local reader compares one or more research bibliographies with ORCID works. It gives a subsequent participant a way to recover the examination, see its limits and check for changes. A correspondence is a lead for scholarly examination. It confers no authorship, endorsement, claim support or permission to publish.

## From a phone or tablet

1. Save the HTML file and open it in a JavaScript-enabled browser with Web Crypto. If GitHub shows source, use **Download raw file** and open the downloaded file. Some file previews disable scripts.
2. For a first review, enter the question and select the research .bib files. Identically named files are numbered in selection order. Include the repository path and revision in the question when relevant. File selection supplies names and bytes, without repository paths.
3. Select an [ORCID BibTeX export](https://support.orcid.org/hc/en-us/articles/360006971453-Exporting-works-into-a-BibTeX-file) and enter the corresponding iD. Alternatively use a saved public API v3 works JSON response or choose **Read public works once** and enter the iD.
4. Compare. Open **Input notes** and **Review** first. Save the private JSON receipt beside the source files in a location appropriate to their access conditions.
5. Next time, open that receipt to recover the review immediately. For a new ORCID check, choose **Reuse the saved bibliography entries**. To examine revised bibliographies against an older observation, choose **Reuse earlier observation offline**. Supply fresh inputs on both sides to check both.

A receipt contains bibliography metadata, including potentially private titles and names. Keep it out of this public repository. The reader has no server component, telemetry, credential storage, background schedule or write-back. It sends no files to GitHub or ORCID. No review is saved automatically.

## How to read a result

- **Correspondence** means the recorded DOI agrees or a normalized title and year agree without a detected conflict. Title comparison uses NFC, lower case, whitespace folding and removal of BibTeX braces. It does not expand TeX accents, infer editions or equate different identifiers.
- **Review** includes title-only candidates, conflicting identifiers, repeated or conflicting keys, multiple candidates and selected warning phrases in source notes. These checks are incomplete. Examine the work itself before citing.
- **No match observed** is relative to the supplied input. A missing work could reflect visibility, grouping or export selection.
- Malformed entries may be held outside the totals. Inspect the recorded key and line. Parsing resumes at the next recognizable entry header where possible. Original files remain untouched.
- ORCID groups and individual summaries are counted separately. A summary's source identifies the provider of the record. The reader does not infer who wrote or read a work. A BibTeX export may contain a subset, lacks the API grouping history and relies on the reviewer for the iD.

## What crosses the interface

The comparison uses explicitly selected resources. Local observations record a filename, byte digest, read time for the ORCID input, purpose, retained fields and findings. The review time is distinct from the date an export was originally obtained. An earlier receipt can supply already extracted fields without rereading the files. Its checksum is carried forward. Preserve original inputs separately for future examination.

The receipt format is `inquisitio.orcid/1`. The outer SHA-256 covers the UTF-8 bytes of `JSON.stringify(body)` in stored key order. It helps detect unintentional changes. Anyone who edits a receipt can recompute its checksum. It provides no independent authentication. Review differences are measured by source digest and ORCID put code, or provisionally by BibTeX export key. A changed record does not overwrite a prior observation.

Use UTF-8 literal BibTeX fields with braced, quoted or simple values. Macro expansion, concatenation, cross-reference inheritance and full LaTeX interpretation are outside this reader. Inputs are limited to 8 MiB apiece, receipts to 32 MiB, bibliographies to 5,000 entries combined and comparisons to two million record pairs. Use smaller selections on memory-limited devices.

## Public API

Live mode makes one anonymous GET to the public ORCID v3.0 works endpoint with an explicit iD. No sign-in or update request is involved. A browser, network or the service may decline that request. The offline options remain available. The live option is designed for individual non-commercial use subject to [ORCID's Public APIs Terms of Service](https://info.orcid.org/public-client-terms-of-service/). Review applicable terms before any organizational deployment. See [ORCID's reading guide](https://info.orcid.org/documentation/api-tutorials/api-tutorial-read-data-on-a-record/).

## Testing

Run `node tests/run.mjs` with Node 20 or later from this directory. The tests exercise the embedded application with synthetic files, a small DOM substitute and stubbed network responses. Optional browser checks use `python tests/review.py` with Playwright and its Chromium browser installed. Both suites intercept live requests. Neither requires a researcher account.

[Rights and use](../../RIGHTS.md)
