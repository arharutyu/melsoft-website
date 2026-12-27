import Head from 'next/head';

const diagramColors = { client: ['#e9f3fb','#47769d'], auth: ['#f0ebf8','#7657a5'], api: ['#e5f2f2','#167981'], service: ['#e5eef3','#4a6c83'], data: ['#edf5e9','#57804e'], external: ['#fff2df','#a77531'] };

export default function Reference({ authenticated, documents, document, next, failed }) {
  return (
    <>
      <Head>
        <title>{document ? document.title + ' | Melsoft Reference' : 'Reference | Melsoft'}</title>
        <meta name="robots" content="noindex,nofollow,noarchive" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
      </Head>
      <main className="reference">
        <header className="top">
          <a className="brand" href="/reference/"><span>Melsoft</span><small>Reference</small></a>
          {authenticated && <form action="/api/reference-session/" method="post">
            <input type="hidden" name="action" value="logout" />
            <button className="secondary" type="submit">Sign out</button>
          </form>}
        </header>
        {!authenticated ? (
          <section className="login">
            <div className="kicker">Private workspace</div>
            <h1>Reference library</h1>
            <p>Enter your reference password to continue.</p>
            <form action="/api/reference-session/" method="post">
              <input type="hidden" name="next" value={next} />
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus maxLength={128} />
              {failed && <p role="alert" className="error">Incorrect password. Please try again.</p>}
              <button className="primary" type="submit">Unlock reference library</button>
            </form>
          </section>
        ) : document ? (
          <div className="article-layout">
            <aside className="sidebar">
              <a className="back" href="/reference/">← All reference documents</a>
              <nav className="contents" aria-label="Table of contents">
                <strong>On this page</strong>
                {document.sections.map((section, i) => <a key={i} href={'#' + (section.id || ('section-' + i))}>{section.heading}</a>)}
              </nav>
            </aside>
            <article className="article">
              <a className="back mobile-back" href="/reference/">← All reference documents</a>
              <h1>{document.title}</h1>
              <p className="intro">{document.description}</p>
              <p className="date">Updated {document.updated}</p>
              <details className="mobile-contents">
                <summary>On this page</summary>
                <nav className="contents" aria-label="Table of contents">
                  {document.sections.map((section, i) => <a key={i} href={'#' + (section.id || ('section-' + i))}>{section.heading}</a>)}
                </nav>
              </details>
              {document.sections.map((section, i) => (
                <section key={i} id={section.id || ('section-' + i)} className="section">
                  <h2>{section.heading}</h2>
                  {(section.paragraphs || []).map((p, j) => <p key={j}>{p}</p>)}
                  {section.diagram && <figure className="diagram">
                    <figcaption><strong>{section.diagram.title}</strong><p>{section.diagram.description}</p></figcaption>
                    <div className="diagram-scroll" tabIndex={0} aria-label="Scrollable architecture diagram">
                      <svg className="diagram-svg" viewBox={'0 0 ' + section.diagram.width + ' ' + section.diagram.height} role="img" aria-label={section.diagram.title + '. ' + section.diagram.description} xmlns="http://www.w3.org/2000/svg">
                        <title>{section.diagram.title}</title>
                        <desc>{section.diagram.description}</desc>
                        <defs><marker id={'diagram-arrow-' + section.id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#527185"/></marker></defs>
                        {section.diagram.edges.map((edge, k) => {
                          const points = edge.points.map(pair => pair.join(',')).join(' ');
                          const segments = edge.points.slice(1).map((end, l) => ({ a: edge.points[l], b: end, length: Math.abs(end[0] - edge.points[l][0]) + Math.abs(end[1] - edge.points[l][1]) }));
                          const labelSegment = segments.filter(seg => seg.a[1] === seg.b[1] && seg.length >= 90).sort((a, b) => b.length - a.length)[0];
                          return <g key={k}><polyline points={points} stroke="#527185" strokeWidth="1.8" strokeLinejoin="round" fill="none" markerEnd={'url(#diagram-arrow-' + section.id + ')'}/>{edge.label && labelSegment && <text x={(labelSegment.a[0] + labelSegment.b[0])/2} y={labelSegment.a[1]-7} textAnchor="middle" fontSize="11" fontWeight="600" fill="#365569" stroke="#fff" strokeWidth="3.5" paintOrder="stroke">{edge.label}</text>}</g>;
                        })}
                        {section.diagram.nodes.map(node => {
                          const colors = diagramColors[node.kind] || diagramColors.service;
                          return <g key={node.id}><rect x={node.x} y={node.y} width={node.w} height={node.h} rx="9" fill={colors[0]} stroke={colors[1]} strokeWidth="1.5"/><rect x={node.x + 2} y={node.y + 8} width="3" height={node.h - 16} rx="1.5" fill={colors[1]}/>{node.lines.map((line,k) => <text key={k} x={node.x + node.w/2} y={node.y + node.h/2 - (node.lines.length - 1)*9 + k*18 + 5} textAnchor="middle" fontSize={k===0?14:12} fontWeight={k===0?700:400} fill={k===0?'#183446':'#3b5969'}>{line}</text>)}</g>;
                        })}
                      </svg>
                    </div>
                    <div className="diagram-legend">{[['client','Web / client'],['auth','Identity / config'],['api','API'],['service','Compute / Lambda'],['data','Data / storage'],['external','External / exception']].map(([key,label]) => <span key={key}><i style={{background:diagramColors[key][0],borderColor:diagramColors[key][1]}}/>{label}</span>)}</div>
                  </figure>}
                  {section.flow && <ol className="architecture">{section.flow.map(([name, detail], j) => <li key={j}><strong>{name}</strong><span>{detail}</span></li>)}</ol>}
                  {section.rows && <dl className="facts">{section.rows.map(([name, detail], j) => <div key={j}><dt>{name}</dt><dd>{detail}</dd></div>)}</dl>}
                  {section.code && <pre><code>{section.code}</code></pre>}
                  {(section.links || []).map((link, j) => <a className="resource" key={j} href={link.url} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>)}
                </section>
              ))}
            </article>
          </div>
        ) : (
          <section className="index">
            <h1>Reference library</h1>
            <p className="intro">Development guides, publishing instructions and project notes.</p>
            <div className="cards">
              {documents.map(doc => <a className="doc" key={doc.slug} href={'/reference/' + doc.slug + '/'}>
                <div className="doc-date">{doc.updated}</div>
                <h2>{doc.title}</h2>
                <p>{doc.description}</p>
                <span>Read guide →</span>
              </a>)}
            </div>
          </section>
        )}
        <footer>Melsoft · Private reference library</footer>
      </main>
      <style jsx>{`
        .reference{min-height:100vh;background:#f6f8fb;color:#1b2937;font-family:Arial,Helvetica,sans-serif;padding:0 24px 24px}
        .top{max-width:1200px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #dce4eb;padding:22px 0;gap:16px}
        .brand{display:flex;align-items:baseline;gap:12px;text-decoration:none;color:#1b2937}
        .brand span{font-size:24px;font-weight:800;letter-spacing:-.8px}.brand small{font-size:14px;color:#526476;font-weight:600}
        .login,.index{margin:50px auto;max-width:900px}.login{max-width:430px;background:white;border:1px solid #dce4eb;border-radius:14px;padding:32px;box-shadow:0 12px 40px rgba(26,45,64,.06)}
        h1{font-size:clamp(27px,4vw,40px);line-height:1.15;letter-spacing:-.9px;color:#1b2937;margin:0 0 14px;font-weight:750}
        h2{font-size:22px;line-height:1.35;color:#1b2937;font-weight:700;margin:0 0 12px}
        p{font-size:16px;line-height:1.7;color:#46596b;margin:0 0 16px}
        .kicker,.date,.doc-date{font-size:13px;letter-spacing:.02em;color:#65788a;margin-bottom:14px}
        label{display:block;font-size:14px;font-weight:700;margin:25px 0 8px}
        input[type=password]{width:100%;border:1px solid #b7c7d5;border-radius:8px;padding:12px 14px;font:inherit;background:#fff;color:#152b3b}
        input:focus{outline:2px solid #187c82;outline-offset:2px}
        .primary,.secondary{border:0;border-radius:8px;font-weight:700;padding:12px 17px;cursor:pointer;font-size:14px}
        .primary{margin-top:17px;width:100%;background:#0b6d73;color:white}
        .secondary{background:#e4ebf0;color:#1b2937}
        .error{color:#a22626;font-size:14px;margin:10px 0 0}.intro{font-size:18px}
        .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),1fr));gap:18px;margin-top:30px}
        .doc{display:block;background:#fff;border:1px solid #dce4eb;border-radius:12px;padding:25px;text-decoration:none;transition:border-color .15s}
        .doc:hover{border-color:#0b6d73}.doc span,.resource,.back,.contents a{color:#0b6d73;font-weight:600}
        .article-layout{max-width:1200px;margin:40px auto;display:grid;grid-template-columns:265px minmax(0,1fr);gap:42px;align-items:start}
        .sidebar{position:sticky;top:20px;max-height:calc(100vh - 40px);overflow-y:auto;padding:0 16px 18px 0;border-right:1px solid #dce4eb;scrollbar-width:thin}
        .back{display:inline-block;margin-bottom:22px;font-size:14px}.article{min-width:0;max-width:900px;overflow-wrap:anywhere}.contents{display:flex;flex-direction:column;align-items:stretch;gap:3px}.contents strong{font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#65788a;margin:0 10px 10px}.contents a{display:block;font-size:14px;line-height:1.4;text-decoration:none;border-radius:6px;padding:7px 10px}.contents a:hover,.contents a:focus-visible{background:#e1efef;color:#084d52}
        .mobile-back,.mobile-contents{display:none}
        .facts{margin:20px 0;background:#fff;border:1px solid #dce4eb;border-radius:9px;overflow:hidden}.facts div{display:grid;grid-template-columns:minmax(125px,30%) minmax(0,1fr);gap:16px;padding:12px 16px;border-bottom:1px solid #dce4eb}.facts div:last-child{border-bottom:0}.facts dt{font-weight:700;font-size:14px;color:#263d4d}.facts dd{margin:0;font-size:14px;line-height:1.6;color:#46596b}
        .diagram{margin:22px 0 26px;padding:18px;background:#fff;border:1px solid #dce4eb;border-radius:10px}.diagram figcaption strong{font-size:16px;color:#1b2937;display:block;margin-bottom:8px}.diagram figcaption p{font-size:14px;line-height:1.55;margin:0 0 14px}.diagram-scroll{overflow-x:auto;padding:4px 0;scrollbar-width:thin}.diagram-scroll:focus-visible{outline:2px solid #187c82;outline-offset:3px}.diagram-svg{display:block;width:100%;min-width:790px;height:auto}.diagram-legend{display:flex;flex-wrap:wrap;gap:9px 16px;margin:15px 0 0;align-items:center}.diagram-legend span{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#46596b}.diagram-legend i{display:inline-block;width:12px;height:12px;border:1px solid;border-radius:3px;flex-shrink:0}@media(max-width:520px){.diagram{padding:12px}.diagram-svg{min-width:790px}}
        .architecture{list-style:none;padding:0;display:flex;flex-direction:column;max-width:560px;margin:22px 0;gap:20px}.architecture li{position:relative;padding:14px 18px;border:1px solid #b9d9d9;border-left:4px solid #0b6d73;border-radius:8px;background:#fff}.architecture li:not(:last-child):after{content:'↓';position:absolute;left:24px;bottom:-23px;color:#0b6d73;font-size:17px;font-weight:700}.architecture strong,.architecture span{display:block}.architecture span{font-size:14px;line-height:1.5;color:#46596b;margin-top:4px}
        @media(max-width:780px){.article-layout{display:block;margin:30px auto}.sidebar{display:none}.mobile-back,.mobile-contents{display:block}.mobile-contents{padding:15px 18px;background:#fff;border:1px solid #dce4eb;border-radius:9px;margin:20px 0}.mobile-contents summary{font-weight:700;color:#0b6d73;cursor:pointer}.mobile-contents .contents{margin-top:12px}.facts div{grid-template-columns:1fr;gap:5px}}
        .section{border-top:1px solid #dce4eb;padding-top:25px;margin:25px 0;scroll-margin-top:20px}.resource{display:block;margin:9px 0}
        pre{background:#172c3d;color:#e9f3f5;padding:16px;border-radius:8px;overflow-x:auto;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.65;font-size:14px}.section code{color:inherit;font-family:Consolas,monospace}
        footer{max-width:1200px;margin:50px auto 0;padding-top:18px;border-top:1px solid #dce4eb;background:transparent;color:#65788a;font-size:13px}
        @media(max-width:520px){.reference{padding:0 16px 16px}.login{padding:23px;margin:32px auto}.brand{gap:8px}.brand span{font-size:22px}}
      `}</style>
    </>
  );
}

Reference.referenceArea = true;

export async function getServerSideProps(ctx) {
  const { cookieName, readDocuments, privateHeaders, referencePath } = require('../../utils/reference-vault');
  privateHeaders(ctx.res);
  const slug = Array.isArray(ctx.params?.slug) ? ctx.params.slug.join('/') : '';
  const next = referencePath('/reference/' + (slug ? slug + '/' : ''));
  const documents = readDocuments(ctx.req.cookies[cookieName]);
  if (!documents) return { props: { authenticated: false, next, failed: ctx.query.failed === '1' } };
  if (slug) {
    const document = documents.find(doc => doc.slug === slug);
    if (!document) return { notFound: true };
    return { props: { authenticated: true, document } };
  }
  return { props: { authenticated: true, documents: documents.map(({ slug, title, description, updated }) => ({ slug, title, description, updated })) } };
}

