import { describe, expect, it } from 'vitest';
import { createBlock } from '../../data/catalog';
import { PROJECT_TEMPLATES } from '../../data/templates';
import {
  duplicateBlockInTree,
  findBlockById,
  moveBlockInTree,
  removeBlockFromTree,
  updateBlockInTree,
} from '../blockTree';
import { generateProjectExport } from '../exporter';
import {
  escapeHtml,
  sanitizeCssValue,
  sanitizeFilename,
  sanitizeUrl,
  scanExportSecurity,
  validateProjectJson,
} from '../security';

describe('Site Maker Xavfsizlik Funksiyalari', () => {
  it('HTML maxsus belgilarini xavfsiz kodlaydi', () => {
    const raw = '<script>alert("xss")</script><img onerror="x" src=x>';
    const escaped = escapeHtml(raw);
    expect(escaped).not.toContain('<script>');
    expect(escaped).toContain('&lt;script&gt;');
  });

  it('xavfli URL sxemalarini (javascript:, vbscript:, data:text/html) bloklaydi', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBe('#');
    expect(sanitizeUrl('  java\tscript:alert(1)')).toBe('#');
    expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBe('#');
    expect(sanitizeUrl('https://example.com/page')).toBe('https://example.com/page');
    expect(sanitizeUrl('#aloqa')).toBe('#aloqa');
  });

  it('fayl nomlaridagi path traversal va noqonuniy belgilarni tozalaydi', () => {
    expect(sanitizeFilename('../../etc/passwd')).toBe('etc-passwd');
    expect(sanitizeFilename('Mening Loyiham 2026!')).toBe('mening-loyiham-2026');
    expect(sanitizeFilename('   ', 'default-site')).toBe('default-site');
  });

  it('xavfli CSS qiymatlarini bloklaydi', () => {
    expect(sanitizeCssValue('expression(alert(1))', '#000')).toBe('#000');
    expect(sanitizeCssValue('#0f172a; background: red', '#000')).toBe('#000');
    expect(sanitizeCssValue('#0f172a')).toBe('#0f172a');
  });

  it('eksport xavfsizlik skaneri zararli skriptlarni aniqlaydi', () => {
    const unsafe = scanExportSecurity(
      [{ filename: 'index.html', html: '<body><script>evil()</script></body>' }],
      'body { color: #fff; }',
      'console.log(1);'
    );
    expect(unsafe.safe).toBe(false);
    expect(unsafe.warnings.length).toBeGreaterThan(0);
  });

  it('JSON import tekshiruvi noto‘g‘ri tuzilmani rad etadi va yaroqlisini tozalaydi', () => {
    expect(validateProjectJson(null).valid).toBe(false);
    expect(validateProjectJson({ name: 'Test' }).valid).toBe(false);

    const validTpl = PROJECT_TEMPLATES[0].createProject();
    // Inject an unsafe link to verify recursive sanitization
    const linkBlk = createBlock('link');
    linkBlk.props.href = 'javascript:alert(1)';
    validTpl.pages[0].blocks.push(linkBlk);

    const res = validateProjectJson(validTpl);
    expect(res.valid).toBe(true);
    const lastBlock = res.project?.pages[0].blocks.at(-1);
    expect(lastBlock?.props.href).toBe('#');
  });
});

describe('Site Maker Eksport Tizimi', () => {
  it('ko‘p sahifali loyihadan toza HTML, CSS va JS generatsiya qiladi', () => {
    const project = PROJECT_TEMPLATES[0].createProject();
    const heading = createBlock('heading');
    heading.props.text = '<script>alert("XSS")</script> Salom';
    project.pages[0].blocks.push(heading);

    const exported = generateProjectExport(project);

    expect(exported.pages.length).toBe(2);
    expect(exported.pages[0].filename).toBe('index.html');
    expect(exported.pages[1].filename).toBe('biz-haqimizda.html');
    expect(exported.pages[0].html).toContain('&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;');
    expect(exported.pages[0].html).not.toContain('<script>alert("XSS")</script>');
    expect(exported.css).toContain('.sm-hero-grid');
    expect(exported.js).toContain('.sm-contact-form');
    expect(exported.security.safe).toBe(true);
  });
});

describe('Bloklar daraxti amallari', () => {
  it('blokni topish, yangilash, nusxalash, tartiblash va o‘chirishni to‘g‘ri bajaradi', () => {
    const b1 = createBlock('heading');
    const b2 = createBlock('text');
    let tree = [b1, b2];

    expect(findBlockById(tree, b1.id)?.id).toBe(b1.id);

    tree = updateBlockInTree(tree, b2.id, (b) => ({
      ...b,
      props: { ...b.props, text: 'Yangilangan matn' },
    }));
    expect(findBlockById(tree, b2.id)?.props.text).toBe('Yangilangan matn');

    tree = moveBlockInTree(tree, b2.id, 'up');
    expect(tree[0].id).toBe(b2.id);

    tree = duplicateBlockInTree(tree, b2.id);
    expect(tree.length).toBe(3);

    tree = removeBlockFromTree(tree, b1.id);
    expect(tree.length).toBe(2);
    expect(findBlockById(tree, b1.id)).toBeNull();
  });
});
