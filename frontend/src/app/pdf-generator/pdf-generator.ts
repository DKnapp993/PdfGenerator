import {
  Component, ElementRef, HostListener,
  OnDestroy, OnInit, ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

// ── SVG icon paths (Lucide-derived, stroke 1.75) ──────────────────────────────
const ICON_PATHS: Record<string, string> = {
  bold: '<path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/>',
  italic: '<line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/>',
  strike: '<path d="M16 4H9a3 3 0 0 0-2.83 4"/><path d="M14 12a4 4 0 0 1 0 8H6"/><line x1="4" y1="12" x2="20" y2="12"/>',
  code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
  list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
  listOl: '<line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
  quote: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3z"/>',
  table: '<rect x="3" y="3" width="18" height="18" rx="1"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  helpCircle: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  chevronDown: '<polyline points="6 9 12 15 18 9"/>',
  chevronUp: '<polyline points="18 15 12 9 6 15"/>',
  type: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
};

const SAMPLE = `# Unified Connector SDK — v3.2 PRD

> **Status:** Draft · **Owner:** Lena Weber · **Updated:** 2026-05-07

A proposal to consolidate our seven internal connector frameworks into a single, declarative SDK that ships with the platform. The goal is to reduce time-to-first-byte for a new integration from **~3 weeks to ~3 days**, while keeping the operational guarantees customers depend on.

---

## 1. Background

Cross System Bytes currently maintains separate adapter codebases for REST, OData, JDBC, gRPC, GraphQL, file drops and webhooks. Each has its own configuration shape, retry policy and observability hooks. New connectors are written by *forking* the closest match — a pattern that produces drift, security gaps, and the recurring "why does the Snowflake adapter ignore the per-tenant rate limit?" question.

> "We have one platform but seven philosophies. The cost shows up as connector bugs that never quite get fixed everywhere." — *Internal architecture review, March 2026*

## 2. Goals

- **Single SDK surface.** One \`Connector\` interface; one config schema (Zod-validated); one telemetry contract.
- **Generated types.** OpenAPI / OData / GraphQL schemas compile into typed connector skeletons.
- **Declarative mapping.** Field mapping moves from imperative TypeScript into a YAML DSL with a visual editor.
- **Hot-reloadable** in dev; **immutable, signed** in production.

### Non-goals

- Replacing the visual flow editor (separate workstream).
- Supporting connectors *outside* our hosted runtime (open-source SDK is a follow-up RFC).

## 3. Proposed architecture

\`\`\`ts
// One contract — every connector implements this.
export interface Connector<C, T> {
  readonly meta: ConnectorMeta;
  configSchema: ZodSchema<C>;
  open(ctx: ConnectionContext, config: C): Promise<Session>;
  read(session: Session, cursor?: string): AsyncIterable<T>;
  write?(session: Session, batch: T[]): Promise<WriteResult>;
  close(session: Session): Promise<void>;
}
\`\`\`

Three layers replace the existing seven frameworks:

1. **Transport adapters** — REST, gRPC, JDBC drivers (thin, isolated).
2. **Schema bridge** — turns external schemas into our internal record shape.
3. **Connector core** — the \`Connector<C,T>\` your team writes.

## 4. Migration plan

| Phase | Connectors | Owner | Target date |
|-------|-----------|-------|-------------|
| Pilot | Salesforce, Stripe | Platform team | Q3 2026 |
| Wave 1 | SAP ERP, Snowflake, PostgreSQL | Integrations | Q4 2026 |
| Wave 2 | HubSpot, Zendesk, Shopify | Integrations | Q1 2027 |
| Long tail | 14 remaining adapters | Distributed | Q2 2027 |

## 5. Risks & mitigations

- **Risk:** Existing customers depend on quirks of legacy adapters.
  *Mitigation:* Shadow-run new SDK adapters in production for two release cycles; diff outputs row-by-row.
- **Risk:** Engineers prefer the imperative style and resist YAML mapping.
  *Mitigation:* The visual mapping editor emits the YAML; engineers can drop into TypeScript escape hatches when needed.
- **Risk:** Schema compilation cannot represent every legacy field type.
  *Mitigation:* Provide a typed \`unknown\` escape and audit usage monthly.

## 6. Acceptance criteria

- [x] Architecture review signed off (Apr 28)
- [x] Spike on Salesforce + Stripe pilot
- [ ] CI pipeline for connector packages
- [ ] Documentation site at \`docs.csb.dev/sdk\`
- [ ] First customer-visible release behind a feature flag

## 7. Open questions

1. Do we ship the SDK as a private npm package or a Bazel-managed monorepo target?
2. What is the deprecation window for the legacy frameworks — six months or twelve?
3. Should the YAML DSL allow inline Liquid templates, or require a typed expression layer?

---

*See also:* the [connector telemetry spec](#) and the [field mapping DSL grammar](#) for downstream details.
`;

const CHEAT_ITEMS: [string, string][] = [
  ['# Heading 1', 'Largest heading'],
  ['## Heading 2', 'Section heading'],
  ['**bold**', 'Bold text'],
  ['*italic*', 'Italic text'],
  ['~~strike~~', 'Strikethrough'],
  ['`code`', 'Inline code'],
  ['[label](url)', 'Link'],
  ['![alt](src)', 'Image'],
  ['- item', 'Bulleted list'],
  ['1. item', 'Numbered list'],
  ['> quote', 'Block quote'],
  ['```\\ncode\\n```', 'Code block'],
  ['| a | b |', 'Table row'],
  ['---', 'Horizontal rule'],
  ['- [ ] task', 'Task list'],
];

interface Stats { words: number; chars: number; lines: number; readingMin: number; }

@Component({
  selector: 'app-pdf-generator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pdf-generator.html',
  styleUrl: './pdf-generator.scss',
})
export class PdfGenerator implements OnInit, OnDestroy {
  @ViewChild('editorTextarea') textareaEl!: ElementRef<HTMLTextAreaElement>;

  // Editor state
  content = SAMPLE;
  docTitle = 'MarkDown Pdf Generator';

  // UI state
  cheatOpen = false;
  settingsOpen = false;
  viewTab: 'editor' | 'preview' = 'preview';
  isDownloading = false;

  // Editor settings
  layout: 'split' | 'tabbed' = 'split';
  editorTheme: 'light' | 'sepia' | 'dark' = 'light';
  editorFont: 'mono' | 'sans' = 'mono';

  // Save state
  saveState: 'saving' | 'saved' = 'saved';
  savedAt = 'just now';

  // Computed
  previewHtml: SafeHtml = '';
  lineNumbers = '1';
  stats: Stats = { words: 0, chars: 0, lines: 1, readingMin: 1 };
  readonly cheatItems = CHEAT_ITEMS;

  private saveTimer?: ReturnType<typeof setTimeout>;
  private tickInterval?: ReturnType<typeof setInterval>;
  private saveStartMs = 0;
  private readonly iconCache = new Map<string, SafeHtml>();

  constructor(private sanitizer: DomSanitizer, private http: HttpClient) {}

  ngOnInit(): void {
    marked.use({ gfm: true, breaks: false });
    const stored = localStorage.getItem('csb_md_content');
    if (stored) this.content = stored;
    this.recompute();
  }

  ngOnDestroy(): void {
    clearTimeout(this.saveTimer);
    clearInterval(this.tickInterval);
  }

  // ── Icon helper ────────────────────────────────────────────────
  icon(name: string, size = 16): SafeHtml {
    const key = `${name}:${size}`;
    if (!this.iconCache.has(key)) {
      const paths = ICON_PATHS[name] || '';
      const svg = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
      this.iconCache.set(key, this.sanitizer.bypassSecurityTrustHtml(svg));
    }
    return this.iconCache.get(key)!;
  }

  // ── Keyboard shortcuts ─────────────────────────────────────────
  @HostListener('window:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {
    if (!(e.metaKey || e.ctrlKey)) return;
    if (e.key === 'b') { e.preventDefault(); this.onAction('bold'); }
    else if (e.key === 'i') { e.preventDefault(); this.onAction('italic'); }
    else if (e.key === 'k') { e.preventDefault(); this.onAction('link'); }
    else if (e.key === 'p') { e.preventDefault(); this.downloadPdf(); }
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent): void {
    const target = e.target as HTMLElement;
    if (this.settingsOpen && !target.closest('.header-actions')) {
      this.settingsOpen = false;
    }
  }

  // ── Content change ─────────────────────────────────────────────
  onInput(e: Event): void {
    this.content = (e.target as HTMLTextAreaElement).value;
    this.recompute();
    this.triggerAutoSave();
  }

  onTitleChange(): void {
    localStorage.setItem('csb_md_title', this.docTitle);
    this.triggerAutoSave();
  }

  private recompute(): void {
    this.previewHtml = this.renderMd(this.content);
    this.computeStats();
    this.computeLineNumbers();
    localStorage.setItem('csb_md_content', this.content);
  }

  private renderMd(md: string): SafeHtml {
    try {
      const raw = marked.parse(md || '') as string;
      const clean = DOMPurify.sanitize(raw, { ADD_ATTR: ['target', 'id'] });
      return this.sanitizer.bypassSecurityTrustHtml(clean);
    } catch {
      return this.sanitizer.bypassSecurityTrustHtml('<p><em>Could not render markdown.</em></p>');
    }
  }

  private computeStats(): void {
    const stripped = this.content.replace(/[`*_~#>\-\[\]\(\)!]/g, ' ').replace(/\n/g, ' ');
    const words = stripped.trim().split(/\s+/).filter(Boolean).length;
    this.stats = {
      words,
      chars: this.content.length,
      lines: this.content.split('\n').length,
      readingMin: Math.max(1, Math.round(words / 220)),
    };
  }

  private computeLineNumbers(): void {
    const count = this.content.split('\n').length;
    this.lineNumbers = Array.from({ length: count }, (_, i) => i + 1).join('\n');
  }

  // ── Auto-save ──────────────────────────────────────────────────
  private triggerAutoSave(): void {
    this.saveState = 'saving';
    clearTimeout(this.saveTimer);
    clearInterval(this.tickInterval);
    this.saveTimer = setTimeout(() => {
      this.saveState = 'saved';
      this.savedAt = 'just now';
      this.saveStartMs = Date.now();
      this.tickInterval = setInterval(() => {
        const s = Math.floor((Date.now() - this.saveStartMs) / 1000);
        if (s < 5) this.savedAt = 'just now';
        else if (s < 60) this.savedAt = `${s}s ago`;
        else this.savedAt = `${Math.floor(s / 60)} min ago`;
      }, 5000);
    }, 700);
  }

  // ── Toolbar actions ────────────────────────────────────────────
  onAction(action: string): void {
    const ta = this.textareaEl?.nativeElement;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const value = this.content;
    const sel = value.slice(start, end);
    const before = value.slice(0, start);
    const after = value.slice(end);
    let insert = sel;
    let cursor = 0;

    const wrap = (l: string, r = l, ph = 'text') => {
      const inner = sel || ph;
      insert = `${l}${inner}${r}`;
      cursor = sel ? insert.length : l.length + ph.length;
    };
    const prefix = (p: string) => {
      insert = (sel || 'text').split('\n').map(l => p + l).join('\n');
      cursor = insert.length;
    };

    switch (action) {
      case 'h1': prefix('# '); break;
      case 'h2': prefix('## '); break;
      case 'h3': prefix('### '); break;
      case 'bold': wrap('**', '**', 'bold text'); break;
      case 'italic': wrap('*', '*', 'italic text'); break;
      case 'strike': wrap('~~', '~~', 'strikethrough'); break;
      case 'code': wrap('`', '`', 'code'); break;
      case 'link': insert = `[${sel || 'link text'}](https://)`; cursor = insert.length - 1; break;
      case 'image': insert = `![${sel || 'alt'}](https://)`; cursor = insert.length - 1; break;
      case 'ul': prefix('- '); break;
      case 'ol': insert = (sel || 'item').split('\n').map((l, i) => `${i + 1}. ${l}`).join('\n'); cursor = insert.length; break;
      case 'quote': prefix('> '); break;
      case 'codeblock': insert = '```\n' + (sel || 'code') + '\n```'; cursor = insert.length; break;
      case 'table': insert = '| Header | Header |\n|--------|--------|\n| Cell   | Cell   |\n| Cell   | Cell   |'; cursor = insert.length; break;
      default: return;
    }

    this.content = before + insert + after;
    this.recompute();
    this.triggerAutoSave();
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(before.length + cursor, before.length + cursor);
    }, 0);
  }

  // ── PDF download ───────────────────────────────────────────────
  downloadPdf(): void {
    if (this.isDownloading) return;
    this.isDownloading = true;
    this.http.post('/api/pdf/generate',
      { title: this.docTitle, content: this.content },
      { responseType: 'blob' }
    ).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.docTitle.replace(/\s+/g, '_')}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        this.isDownloading = false;
      },
      error: () => { this.isDownloading = false; },
    });
  }

  get workspaceClasses(): string {
    const base = 'workspace';
    const tabbed = this.layout === 'tabbed' ? ' tabbed' : '';
    const showEd = this.layout === 'tabbed' && this.viewTab === 'editor' ? ' show-editor' : '';
    return base + tabbed + showEd;
  }
}
