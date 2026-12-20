import { useRef, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Icon({ name, size = 20, strokeWidth = 1.8, className = "" }) {
  const shared = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };

  const shapes = {
    sparkles: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" /><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" /></>,
    arrow: <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    upload: <><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M20 16.5v2A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5v-2" /></>,
    file: <><path d="M13.5 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9.5L13.5 3Z" /><path d="M13 3v7h7" /><path d="M8 14h8M8 18h6" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    layout: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M9 3v18M9 9h12" /></>,
    history: <><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.9l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.9Z" transform="translate(-1 -1)" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></>,
    x: <><path d="m18 6-12 12M6 6l12 12" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
    bolt: <path d="m13 2-3 9h7L9 22l3-9H5l8-11Z" />,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    checkCircle: <><circle cx="12" cy="12" r="10" /><path d="m8 12 2.5 2.5L16 9" /></>,
    alert: <><path d="M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4M12 17h.01" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  };

  return <svg {...shared}>{shapes[name] || shapes.sparkles}</svg>;
}

function Brand({ compact = false }) {
  return (
    <span className={`brand${compact ? " brand-compact" : ""}`}>
      <span className="brand-mark"><Icon name="sparkles" size={19} strokeWidth={2} /></span>
      <span>Resume<span className="brand-ai">AI</span></span>
    </span>
  );
}

function Button({ children, variant = "primary", onClick, href, className = "", ...props }) {
  const classes = `button button-${variant} ${className}`.trim();
  if (href) {
    return <a className={classes} href={href} onClick={onClick} {...props}>{children}</a>;
  }
  return <button className={classes} onClick={onClick} {...props}>{children}</button>;
}

function LandingPage({ onStart }) {
  const features = [
    { icon: "sparkles", title: "AI Resume Tailoring", text: "Bring your experience to the forefront for every role you pursue." },
    { icon: "target", title: "Job Description Matching", text: "Align your skills and experience with the language in each listing." },
    { icon: "shield", title: "ATS-Friendly Formatting", text: "Keep your resume clear, readable, and ready for applicant systems." },
    { icon: "briefcase", title: "Multi-Job Generation", text: "Create a tailored document for each opportunity in one go." },
    { icon: "mail", title: "Automated Email Delivery", text: "Have finished resumes sent straight to your inbox." },
    { icon: "download", title: "Instant DOCX Downloads", text: "Download your generated documents whenever you need them." },
  ];

  return (
    <div className="landing-page">
      <header className="site-header">
        <a className="brand-link" href="#top" aria-label="ResumeAI home"><Brand /></a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#pricing">Pricing</a>
          <a href="#about">About</a>
        </nav>
        <div className="header-actions">
          <Button onClick={onStart} className="header-cta">Get started <Icon name="arrow" size={16} /></Button>
        </div>
      </header>

      <main>
        <section className="hero-section" id="top">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR CAREER, IN A NEW LIGHT</div>
            <h1>Your Next Opportunity Starts With a <span>Smarter Resume.</span></h1>
            <p className="hero-description">Transform one resume into multiple job-specific, ATS-friendly resumes using AI. Match your skills with job requirements and stand out to recruiters.</p>
            <div className="hero-actions">
              <Button onClick={onStart}>Start tailoring free <Icon name="arrow" size={17} /></Button>
              <Button variant="secondary" href="#features">Explore features</Button>
            </div>
            <div className="hero-assurance"><Icon name="shield" size={16} /> Your resume stays yours. Tailor with confidence.</div>
          </div>
          <div className="hero-visual">
            <div className="visual-glow" />
            <div className="preview-window">
              <div className="preview-topbar">
                <div className="window-dots"><i /><i /><i /></div>
                <span>YOUR RESUME WORKSPACE</span>
                <span className="preview-status"><span /> Preview</span>
              </div>
              <div className="preview-content">
                <div className="preview-sidebar">
                  <div className="mini-brand"><span className="mini-brand-mark"><Icon name="sparkles" size={13} /></span></div>
                  <span className="mini-side-icon active"><Icon name="layout" size={15} /></span>
                  <span className="mini-side-icon"><Icon name="file" size={15} /></span>
                  <span className="mini-side-icon"><Icon name="history" size={15} /></span>
                  <span className="mini-side-icon"><Icon name="settings" size={15} /></span>
                </div>
                <div className="preview-dashboard">
                  <div className="preview-heading">
                    <div><span className="preview-overline">ILLUSTRATIVE PREVIEW</span><h3>Your career, in focus.</h3></div>
                    <div className="preview-avatar"><Icon name="user" size={15} /></div>
                  </div>
                  <div className="match-card">
                    <div className="match-card-main">
                      <div className="match-icon"><Icon name="target" size={18} /></div>
                      <div><span className="muted-caption">SAMPLE JOB MATCH</span><strong>Product Designer</strong><small>Product Studio · Sample role</small></div>
                    </div>
                    <div className="match-score"><strong>86<span>%</span></strong><small>Illustrative</small></div>
                    <div className="match-meter"><span /></div>
                  </div>
                  <div className="preview-lower">
                    <div className="analysis-card">
                      <div className="mini-card-heading"><span>Resume analysis</span><span className="tiny-pill">Sample</span></div>
                      <div className="analysis-row"><span className="analysis-check"><Icon name="check" size={11} /></span><span>Experience identified</span></div>
                      <div className="analysis-row"><span className="analysis-check"><Icon name="check" size={11} /></span><span>Skills aligned</span></div>
                      <div className="analysis-row"><span className="analysis-check"><Icon name="check" size={11} /></span><span>ATS-ready structure</span></div>
                    </div>
                    <div className="generated-card">
                      <div className="mini-card-heading"><span>Generated resumes</span><Icon name="arrow" size={13} /></div>
                      <div className="generated-file">
                        <span className="mini-doc"><Icon name="file" size={14} /></span>
                        <span><strong>Product_Designer.docx</strong><small>Illustrative sample</small></span>
                        <Icon name="download" size={13} />
                      </div>
                    </div>
                  </div>
                  <div className="processing-note"><span className="processing-dot" /><span><b>AI processing</b><small>Preview only · no resume data</small></span><Icon name="sparkles" size={16} /></div>
                </div>
              </div>
            </div>
            <div className="floating-note"><span className="floating-note-icon"><Icon name="sparkles" size={16} /></span><span><strong>Made for your next move</strong><small>One resume. More possibilities.</small></span></div>
          </div>
        </section>

        <section className="capabilities-section" aria-label="Product capabilities">
          <div className="capabilities-intro"><span>BUILT FOR THE JOB SEARCH</span><p>Thoughtful tools for every application.</p></div>
          <div className="capability-item"><span className="capability-icon"><Icon name="sparkles" size={18} /></span><span><strong>AI-powered</strong><small>resume customization</small></span></div>
          <div className="capability-item"><span className="capability-icon"><Icon name="target" size={18} /></span><span><strong>Multiple</strong><small>job matches</small></span></div>
          <div className="capability-item"><span className="capability-icon"><Icon name="shield" size={18} /></span><span><strong>ATS-friendly</strong><small>formatting</small></span></div>
          <div className="capability-item"><span className="capability-icon"><Icon name="file" size={18} /></span><span><strong>Automated</strong><small>document generation</small></span></div>
          <p className="capabilities-footnote">Product capabilities shown; no customer or performance claims.</p>
        </section>

        <section className="section-block features-section" id="features">
          <div className="section-heading">
            <div><span className="section-kicker">A BETTER WAY TO APPLY</span><h2>Everything your resume needs.<br /><span>Nothing it doesn’t.</span></h2></div>
            <p>Spend less time rewriting and more time finding the right opportunity. ResumeAI helps you shape your experience for the role ahead.</p>
          </div>
          <div className="feature-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.title}>
                <span className="feature-icon"><Icon name={feature.icon} size={20} /></span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
                <span className="feature-arrow"><Icon name="arrow" size={16} /></span>
              </article>
            ))}
          </div>
        </section>

        <section className="process-section" id="how-it-works">
          <div className="process-inner">
            <div className="process-copy"><span className="section-kicker">A CLEARER PATH FORWARD</span><h2>From one resume<br />to your next <span>opportunity.</span></h2><p>Keep the process simple. Share your resume, add your email, and let ResumeAI prepare tailored documents for the jobs you’re targeting.</p><Button onClick={onStart}>Try ResumeAI free <Icon name="arrow" size={16} /></Button></div>
            <div className="process-steps">
              <div className="process-step"><span className="step-number">01</span><span className="step-icon"><Icon name="upload" size={19} /></span><div><h3>Upload your resume</h3><p>Start with your existing resume in PDF format.</p></div></div>
              <div className="process-step"><span className="step-number">02</span><span className="step-icon"><Icon name="mail" size={19} /></span><div><h3>Add your email</h3><p>Choose where your generated resumes should be sent.</p></div></div>
              <div className="process-step"><span className="step-number">03</span><span className="step-icon"><Icon name="sparkles" size={19} /></span><div><h3>Generate and download</h3><p>Get job-specific DOCX files ready for your review.</p></div></div>
            </div>
          </div>
        </section>

        <section className="section-block pricing-section" id="pricing">
          <div className="pricing-heading"><span className="section-kicker">SIMPLE, TRANSPARENT PLANS</span><h2>Choose your next step.</h2><p>Plans are for presentation only. Pricing and paid features are not currently available.</p></div>
          <div className="pricing-grid">
            <article className="price-card"><span className="plan-name">Free</span><h3>Start with the essentials.</h3><p className="plan-description">Explore AI-assisted resume tailoring for your next application.</p><div className="price-value">$0 <small>/ presentation only</small></div><ul><li><Icon name="check" size={15} /> Resume tailoring workflow</li><li><Icon name="check" size={15} /> DOCX document downloads</li><li><Icon name="check" size={15} /> Email delivery status</li></ul><Button variant="outline" onClick={onStart}>Get started free <Icon name="arrow" size={15} /></Button></article>
            <article className="price-card featured-price"><span className="plan-badge">COMING SOON</span><span className="plan-name">Pro</span><h3>For your next big move.</h3><p className="plan-description">A future plan for job seekers ready to do more.</p><div className="price-value">— <small>/ coming soon</small></div><ul><li><Icon name="check" size={15} /> Plan details to be announced</li><li><Icon name="check" size={15} /> No paid features available yet</li></ul><Button variant="light" onClick={onStart}>Explore ResumeAI <Icon name="arrow" size={15} /></Button></article>
            <article className="price-card"><span className="plan-name">Enterprise</span><h3>Tailored to your team.</h3><p className="plan-description">Interested in bringing better applications to your organization?</p><div className="price-value">Let’s talk</div><ul><li><Icon name="check" size={15} /> Contact us to discuss your needs</li><li><Icon name="check" size={15} /> No enterprise services currently promised</li></ul><a className="button button-outline" href="mailto:hello@resumeai.example">Contact us <Icon name="arrow" size={15} /></a></article>
          </div>
        </section>

        <section className="closing-cta" id="about">
          <div className="closing-orb closing-orb-one" /><div className="closing-orb closing-orb-two" />
          <span className="closing-kicker"><Icon name="sparkles" size={15} /> A SMARTER START TO YOUR NEXT CHAPTER</span>
          <h2>Your experience deserves<br />to be <span>seen.</span></h2>
          <p>Make every application a little more intentional.</p>
          <Button variant="light" onClick={onStart}>Start tailoring free <Icon name="arrow" size={16} /></Button>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand-block"><a className="brand-link" href="#top"><Brand /></a><p>Your career. Optimized by AI.<br />A clearer way to tailor your next resume.</p></div>
          <div className="footer-links"><div><strong>Product</strong><a href="#features">Features</a><a href="#how-it-works">How it works</a><a href="#pricing">Pricing</a></div><div><strong>Company</strong><a href="#about">About ResumeAI</a><a href="mailto:hello@resumeai.example">Contact</a></div><div><strong>Resources</strong><a href="mailto:privacy@resumeai.example">Privacy Policy</a><a href="mailto:legal@resumeai.example">Terms of Service</a></div></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} ResumeAI. All rights reserved.</span><span>Thoughtful tools for your next opportunity.</span></div>
      </footer>
    </div>
  );
}

function Sidebar({ view, setView, onHome }) {
  const navItems = [
    { id: "overview", label: "Overview", icon: "layout" },
    { id: "workspace", label: "Resume tailoring", icon: "sparkles" },
    { id: "generated", label: "Generated resumes", icon: "file" },
    { id: "history", label: "History", icon: "history" },
    { id: "settings", label: "Settings", icon: "settings" },
  ];
  return (
    <aside className="app-sidebar">
      <button className="sidebar-brand" onClick={onHome} aria-label="Return to ResumeAI landing page"><Brand compact /></button>
      <span className="sidebar-caption">WORKSPACE</span>
      <nav className="sidebar-nav" aria-label="Workspace navigation">
        {navItems.map((item) => <button key={item.id} className={`sidebar-link${view === item.id ? " selected" : ""}`} onClick={() => setView(item.id)}><Icon name={item.icon} size={18} /><span>{item.label}</span></button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-help"><span className="help-mark"><Icon name="sparkles" size={16} /></span><strong>Made for your next move.</strong><p>Tailor your experience to the opportunity ahead.</p><button onClick={() => setView("workspace")}>Start tailoring <Icon name="arrow" size={13} /></button></div>
        <button className="sidebar-profile" onClick={onHome}><span className="profile-avatar"><Icon name="user" size={17} /></span><span><strong>Personal workspace</strong><small>ResumeAI</small></span><Icon name="chevron" size={15} /></button>
      </div>
    </aside>
  );
}

function StatusNotice({ status, emailStatus, errors }) {
  if (!status && !emailStatus && errors.length === 0) return null;
  const isError = status.toLowerCase().startsWith("error") || status.toLowerCase().includes("please") || status.toLowerCase().includes("must be") || emailStatus.toLowerCase().includes("failed");
  const isWarning = emailStatus.toLowerCase().includes("not sent");
  return (
    <div className={`notice${isError || errors.length ? " notice-error" : isWarning ? " notice-warning" : " notice-success"}`} role={isError || errors.length ? "alert" : "status"}>
      <span className="notice-icon"><Icon name={isError || errors.length ? "alert" : isWarning ? "clock" : "checkCircle"} size={19} /></span>
      <div className="notice-content">
        {status && <p>{status}</p>}
        {emailStatus && <p className="notice-email">{emailStatus}</p>}
        {errors.length > 0 && <div className="error-details"><strong>Some jobs could not be processed</strong>{errors.map((item, index) => <p key={`${item.job}-${index}`}><b>{item.job}:</b> {item.error}</p>)}</div>}
      </div>
    </div>
  );
}

function UploadForm({ file, email, setEmail, loading, status, emailStatus, errors, onUpload, inputRef, onFileChange, onRemoveFile }) {
  const [dragging, setDragging] = useState(false);
  const emailError = email.length > 0 && !EMAIL_PATTERN.test(email.trim());
  const fileError = status.toLowerCase().includes("pdf") || status.toLowerCase().includes("10 mb");

  return (
    <div className="workspace-grid">
      <section className="panel upload-panel">
        <div className="panel-heading"><div><span className="section-kicker">LET’S GET STARTED</span><h2>Tailor your resume</h2><p>Upload your resume and tell us where to send your tailored documents.</p></div><span className="panel-step">01 <span>/ 02</span></span></div>
        <div className="form-section">
          <div className="form-label-row"><label htmlFor="resume-file">Your resume</label><span>PDF · Up to 10 MB</span></div>
          {file ? (
            <div className="selected-file">
              <span className="selected-file-icon"><Icon name="file" size={21} /></span>
              <span className="selected-file-info"><strong title={file.name}>{file.name}</strong><small>{(file.size / (1024 * 1024)).toFixed(2)} MB · Ready to upload</small></span>
              <button type="button" className="icon-button remove-file" onClick={onRemoveFile} aria-label="Remove selected resume"><Icon name="x" size={17} /></button>
              <button type="button" className="replace-file" onClick={() => inputRef.current?.click()}>Replace</button>
            </div>
          ) : (
            <div className={`drop-zone${dragging ? " is-dragging" : ""}${fileError ? " has-error" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); onFileChange(event.dataTransfer.files[0]); }}>
              <input ref={inputRef} id="resume-file" className="visually-hidden" type="file" accept=".pdf,application/pdf" onChange={(event) => { onFileChange(event.target.files[0]); event.target.value = ""; }} />
              <span className="drop-icon"><Icon name="upload" size={21} /></span>
              <strong>Drop your resume here</strong>
              <span>or <button type="button" className="browse-button" onClick={() => inputRef.current?.click()}>browse files</button></span>
              <small>PDF only · Maximum file size 10 MB</small>
            </div>
          )}
          {fileError && !file && <p className="field-error"><Icon name="alert" size={14} />{status}</p>}
        </div>
        <div className="form-section email-section">
          <div className="form-label-row"><label htmlFor="recipient-email">Delivery email</label><span>Required</span></div>
          <div className={`email-input-wrap${emailError ? " invalid" : ""}`}><Icon name="mail" size={18} /><input id="recipient-email" type="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" aria-describedby={emailError ? "email-error" : "email-help"} /><span className="input-lock"><Icon name="shield" size={15} /></span></div>
          {emailError ? <p className="field-error" id="email-error"><Icon name="alert" size={14} />Enter a valid email address.</p> : <p className="field-help" id="email-help">Your generated resumes will be sent to this address.</p>}
        </div>
        <Button className="generate-button" onClick={onUpload} disabled={loading}><Icon name={loading ? "sparkles" : "bolt"} size={17} />{loading ? <><span className="spinner" /> Working on your resumes…</> : <>Generate tailored resumes <Icon name="arrow" size={16} /></>}</Button>
        <div className="privacy-note"><Icon name="shield" size={14} /> Your resume is used to prepare this request.</div>
        <StatusNotice status={status} emailStatus={emailStatus} errors={errors} />
      </section>

      <aside className="workspace-aside">
        <div className="aside-card process-card">
          <span className="aside-icon"><Icon name="sparkles" size={18} /></span><span className="section-kicker">WHAT HAPPENS NEXT</span><h3>One clear process.</h3><p>We’ll prepare your tailored resumes and share the results as soon as processing is complete.</p>
          <div className="honest-progress"><span className={loading ? "progress-indicator is-loading" : "progress-indicator"}>{loading ? <span className="spinner spinner-small" /> : <Icon name="check" size={13} />}</span><span><strong>{loading ? "Processing your request" : "Ready when you are"}</strong><small>{loading ? "The server is preparing your documents." : "Detailed progress updates are not available."}</small></span></div>
          <div className="process-disclaimer">No estimated completion stages are shown because the service does not provide stage-level progress.</div>
        </div>
        <div className="aside-card reassurance-card"><span className="reassurance-icon"><Icon name="shield" size={17} /></span><div><strong>Your experience, your way.</strong><p>Review every tailored document before sharing it with an employer.</p></div></div>
        <div className="aside-contact">Need a hand? <a href="mailto:hello@resumeai.example">Get in touch <Icon name="arrow" size={13} /></a></div>
      </aside>
    </div>
  );
}

function ResumeCards({ files, emailStatus }) {
  if (files.length === 0) {
    return <div className="empty-state"><span className="empty-state-icon"><Icon name="file" size={25} /></span><h3>Your resumes will show up here.</h3><p>Once you generate tailored resumes, you can review and download each DOCX file from this space.</p><span className="empty-state-note"><Icon name="shield" size={14} /> Only resumes returned by the service appear here.</span></div>;
  }
  return (
    <div className="resume-card-list">
      {files.map((item) => {
        const baseName = item.filename.replace(/\.[^/.]+$/, "");
        const displayTitle = baseName.replace(/[_-]+/g, " ").replace(/\bresume\b/gi, "").trim() || "Tailored resume";
        return (
          <article className="resume-result-card" key={item.filename}>
            <span className="result-doc-icon"><Icon name="file" size={22} /></span>
            <div className="result-main"><span className="result-job-title">{displayTitle}</span><span className="result-filename">{item.filename}</span></div>
            <span className="result-status"><span /> Generated</span>
            <a className="download-link" href={item.url} download><Icon name="download" size={16} /><span>Download</span></a>
          </article>
        );
      })}
      <div className={`delivery-card${emailStatus.toLowerCase().includes("failed") ? " delivery-failed" : ""}`}>
        <span className="delivery-icon"><Icon name={emailStatus.toLowerCase().includes("failed") ? "alert" : "mail"} size={18} /></span>
        <span className="delivery-copy"><strong>Email delivery</strong><small>{emailStatus || "Not sent"}</small></span>
        <span className={`delivery-pill${emailStatus.toLowerCase().includes("successfully") ? " delivered" : emailStatus.toLowerCase().includes("failed") ? " failed" : ""}`}>{emailStatus.toLowerCase().includes("successfully") ? "Sent" : emailStatus.toLowerCase().includes("failed") ? "Failed" : "Not sent"}</span>
      </div>
    </div>
  );
}

function App() {
  const [file, setFile] = useState(null);
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState("");
  const [emailStatus, setEmailStatus] = useState("");
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [view, setView] = useState("landing");
  const inputRef = useRef(null);

  const clearResultState = () => {
    setFiles([]);
    setErrors([]);
    setStatus("");
    setEmailStatus("");
  };

  const handleFileChange = (nextFile) => {
    if (!nextFile) return;
    clearResultState();
    if (nextFile.type !== "application/pdf" && !nextFile.name.toLowerCase().endsWith(".pdf")) {
      setFile(null);
      setStatus("Please choose a PDF file.");
      return;
    }
    if (nextFile.size > MAX_FILE_SIZE) {
      setFile(null);
      setStatus("Your PDF must be no larger than 10 MB.");
      return;
    }
    setFile(nextFile);
  };

  const removeFile = () => {
    setFile(null);
    clearResultState();
    if (inputRef.current) inputRef.current.value = "";
  };

  const upload = async () => {
    if (!file) {
      setStatus("Please select a PDF file.");
      return;
    }
    if (!email.trim()) {
      setStatus("Please enter a recipient email address.");
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setStatus("Please enter a valid email address.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setStatus("Your PDF must be no larger than 10 MB.");
      return;
    }

    const form = new FormData();
    form.append("file", file);
    form.append("email", email.trim());

    try {
      setLoading(true);
      setStatus("Processing your resume...");
      setEmailStatus("");
      setFiles([]);
      setErrors([]);

      const response = await axios.post(`${API_URL}/upload`, form);
      const requestId = response.data.request_id;
      const generatedFiles = response.data.files.map((filename) => ({
        filename,
        url: `${API_URL}/download/${requestId}/${encodeURIComponent(filename)}`,
      }));

      setFiles(generatedFiles);
      setErrors(response.data.errors || []);
      setStatus(`Completed! Generated ${generatedFiles.length} tailored resume(s).`);

      if (response.data.email_status === "sent") {
        setEmailStatus("Email sent successfully!");
      } else if (response.data.email_status === "failed") {
        setEmailStatus(`Resume generation succeeded, but email failed: ${response.data.email_error || "Unknown SMTP error"}`);
      } else {
        setEmailStatus("Email was not sent.");
      }
    } catch (error) {
      const message = error.response?.data?.error || error.response?.data?.message || error.message || "Something went wrong.";
      setStatus(`Error: ${message}`);
      if (error.response?.data?.errors) setErrors(error.response.data.errors);
    } finally {
      setLoading(false);
    }
  };

  const openWorkspace = () => {
    setView("workspace");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  if (view === "landing") return <LandingPage onStart={openWorkspace} />;

  return (
    <div className="application-shell">
      <Sidebar view={view} setView={setView} onHome={() => setView("landing")} />
      <main className="app-main">
        <header className="app-topbar">
          <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={14} /><strong>{view === "overview" ? "Overview" : view === "workspace" ? "Resume tailoring" : view === "generated" ? "Generated resumes" : view === "history" ? "History" : "Settings"}</strong></div>
          <button className="topbar-help" onClick={() => setView("workspace")}><Icon name="sparkles" size={16} /> Tailor a resume</button>
        </header>
        {view === "overview" && (
          <div className="app-content">
            <div className="page-heading"><div><span className="section-kicker">YOUR CAREER WORKSPACE</span><h1>Welcome to ResumeAI<span>.</span></h1><p>A little more intention for every application.</p></div><Button onClick={() => setView("workspace")}><Icon name="plus" size={17} /> New tailoring</Button></div>
            <div className="stats-grid">
              <article className="stat-card"><span className="stat-icon stat-violet"><Icon name="file" size={19} /></span><span className="stat-label">Generated resumes</span><strong>{files.length}</strong><small>{files.length ? "From your current session" : "Your generated resumes will appear here"}</small></article>
              <article className="stat-card"><span className="stat-icon stat-blue"><Icon name="clock" size={19} /></span><span className="stat-label">Latest request</span><strong className="stat-status-text">{loading ? "Processing" : files.length ? "Complete" : status.toLowerCase().startsWith("error") ? "Failed" : "Not started"}</strong><small>{status || "Request status appears here"}</small></article>
              <article className="stat-card"><span className="stat-icon stat-green"><Icon name="mail" size={19} /></span><span className="stat-label">Email delivery</span><strong className="stat-status-text">{emailStatus.toLowerCase().includes("successfully") ? "Sent" : emailStatus.toLowerCase().includes("failed") ? "Failed" : emailStatus ? "Not sent" : "—"}</strong><small>{emailStatus || "Delivery status appears after a request"}</small></article>
            </div>
            <div className="dashboard-columns">
              <section className="panel dashboard-upload-card"><div className="dashboard-card-heading"><div><span className="section-kicker">QUICK ACTION</span><h2>Ready for your next application?</h2><p>Tailor your resume to a job description and get a polished document ready to review.</p></div><span className="quick-action-art"><Icon name="sparkles" size={24} /></span></div><Button onClick={() => setView("workspace")}>Start tailoring <Icon name="arrow" size={16} /></Button><div className="dashboard-benefits"><span><Icon name="check" size={14} /> PDF upload</span><span><Icon name="check" size={14} /> DOCX downloads</span><span><Icon name="check" size={14} /> Email updates</span></div></section>
              <section className="panel recent-panel"><div className="list-heading"><div><span className="section-kicker">YOUR ACTIVITY</span><h2>Recent resumes</h2></div><button onClick={() => setView("generated")} className="view-all">View all <Icon name="arrow" size={14} /></button></div><ResumeCards files={files} emailStatus={emailStatus} /></section>
            </div>
            <footer className="app-footer">Your career. Optimized by AI. <span>ResumeAI</span></footer>
          </div>
        )}
        {view === "workspace" && (
          <div className="app-content">
            <div className="page-heading workspace-page-heading"><div><span className="section-kicker">YOUR NEXT OPPORTUNITY</span><h1>Make your experience <span>stand out.</span></h1><p>One resume can open more doors. Let’s tailor yours for the roles ahead.</p></div><span className="secure-label"><Icon name="shield" size={15} /> Private workspace</span></div>
            <UploadForm file={file} email={email} setEmail={setEmail} loading={loading} status={status} emailStatus={emailStatus} errors={errors} onUpload={upload} inputRef={inputRef} onFileChange={handleFileChange} onRemoveFile={removeFile} />
            {files.length > 0 && <section className="panel workspace-results"><div className="list-heading"><div><span className="section-kicker">READY FOR YOUR REVIEW</span><h2>Your generated resumes</h2></div><span className="result-count">{files.length} {files.length === 1 ? "document" : "documents"}</span></div><ResumeCards files={files} emailStatus={emailStatus} /></section>}
            <footer className="app-footer">Your career. Optimized by AI. <span>ResumeAI</span></footer>
          </div>
        )}
        {view === "generated" && (
          <div className="app-content">
            <div className="page-heading"><div><span className="section-kicker">YOUR DOCUMENTS</span><h1>Generated resumes<span>.</span></h1><p>Documents returned by the service in your current session.</p></div><Button onClick={() => setView("workspace")}><Icon name="plus" size={17} /> New tailoring</Button></div>
            <section className="panel generated-panel"><ResumeCards files={files} emailStatus={emailStatus} /></section>
            <footer className="app-footer">Your career. Optimized by AI. <span>ResumeAI</span></footer>
          </div>
        )}
        {view === "history" && (
          <div className="app-content">
            <div className="page-heading"><div><span className="section-kicker">YOUR ACTIVITY</span><h1>History<span>.</span></h1><p>ResumeAI does not currently store past generation requests.</p></div></div>
            <section className="panel history-panel"><span className="empty-state-icon"><Icon name="history" size={25} /></span><h2>No saved history</h2><p>Generated results remain available for this session. Start a new tailoring request whenever you’re ready.</p><Button onClick={() => setView("workspace")}>Start tailoring <Icon name="arrow" size={15} /></Button></section>
            <footer className="app-footer">Your career. Optimized by AI. <span>ResumeAI</span></footer>
          </div>
        )}
        {view === "settings" && (
          <div className="app-content">
            <div className="page-heading"><div><span className="section-kicker">PREFERENCES</span><h1>Settings<span>.</span></h1><p>Your email is set individually for each resume generation request.</p></div></div>
            <section className="panel settings-panel"><span className="settings-icon"><Icon name="mail" size={19} /></span><div><h2>Email delivery</h2><p>Choose a recipient address in the resume tailoring workspace. Email preferences are not saved between requests.</p></div><Button variant="outline" onClick={() => setView("workspace")}>Open workspace <Icon name="arrow" size={15} /></Button></section>
            <footer className="app-footer">Your career. Optimized by AI. <span>ResumeAI</span></footer>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
