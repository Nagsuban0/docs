import React, { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
// import AssistantWidget from "../AssistantWidget.jsx";
import "../styles.css";
import {
  GraduationCap, BookOpen, House, Info, Files, CircleHelp, Mail,
  UserRound, Search, Zap, ShieldCheck, BellRing, ChartNoAxesCombined,
  Menu, X, AudioLines, FileText, ClipboardList, Clock3, ArrowUpRight,
  ChevronDown, MapPin, Phone, AtSign
} from "lucide-react";


const navItems = [
  { label: "Home", href: "#home", icon: House },
  { label: "About", href: "#about", icon: Info },
  { label: "Documents", href: "#documents", icon: Files },
  { label: "FAQs", href: "#faqs", icon: CircleHelp },
  { label: "Contact", href: "#contact", icon: Mail },
];

const features = [
  { icon: Zap, title: "Fast & Easy", detail: "Request Process", color: "yellow" },
  { icon: ShieldCheck, title: "Secure & Reliable", detail: "Transaction", color: "green" },
  { icon: BellRing, title: "Real-Time", detail: "Notifications", color: "blue" },
  { icon: ChartNoAxesCombined, title: "Track Your", detail: "Request Status", color: "blue" },
];

const documentTypes = [
  { icon: FileText, title: "Transcript of Records", note: "Academic records and grades" },
  { icon: GraduationCap, title: "Certificate of Enrollment", note: "Proof of current enrollment" },
  { icon: ShieldCheck, title: "Good Moral Certificate", note: "Character and conduct record" },
  { icon: BookOpen, title: "Diploma", note: "Graduation credential" },
];

const faqs = [
  { q: "How do I request a school document?", a: "Use the Search / Track field to find an existing request. To submit a new request, sign in to your student account and follow the document request process." },
  { q: "How can I track my request?", a: "Enter the tracking number or reference provided after submitting your request, then select Track. Live tracking will be available once the system is connected to the school records API." },
  { q: "How long does document processing take?", a: "Processing time depends on the document type and the school's verification process. Your request status will show updates when notifications are enabled." },
];

function Logo() {
  return (
    <a href="#home" className="brand" aria-label="RSST Home">
      <img
        src="/images/logo.jpg"
        alt="RSST Logo"
        className="brand-logo"
      />

      <span className="brand-text">
        <strong>Renaissance School of Science and Technology Inc.</strong>
        <small><b>School Document Request Management System</b></small>
      </span>
    </a>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="site-header">
      <Logo />
      <button className="mobile-menu-button" type="button" onClick={() => setOpen(!open)} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="primary-navigation">
        {open ? <X size={23}/> : <Menu size={23}/>}
      </button>
      <nav id="primary-navigation" className={`main-nav ${open ? "is-open" : ""}`} aria-label="Main navigation">
        {navItems.map(({ label, href, icon: Icon }, index) => (
          <a key={label} className={`nav-link ${index === 0 ? "active" : ""}`} href={href} onClick={close}>
            <Icon aria-hidden="true"/><span>{label}</span>
          </a>
        ))}
        <a className="login-button" href="/login" onClick={close}><UserRound/><span>Login</span></a>
      </nav>
    </header>
  );
}

function SearchTrack() {
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  function submit(event) {
    event.preventDefault();
    setMessage(query.trim()
      ? `Tracking search: ${query.trim()}. Connect this form to your backend API for live results.`
      : "Enter a document name or tracking number.");
  }
  return (
    <div className="search-wrap">
      <form className="search-track" onSubmit={submit}>
        <Search className="search-leading-icon" aria-hidden="true"/>
        <input value={query} onChange={e => { setQuery(e.target.value); setMessage(""); }} type="search" placeholder="Search / Track Documents..." aria-label="Search or track documents" />
        <button type="submit" className="track-button"><AudioLines/><span>Track</span></button>
      </form>
      {message && <p className="search-message" role="status">{message}</p>}
    </div>
  );
}

function Feature({ icon: Icon, title, detail, color }) {
  return <div className="feature-item"><span className={`feature-icon ${color}`}><Icon/></span><span className="feature-title">{title}</span><span className="feature-detail">{detail}</span></div>;
}

function Hero() {
  return (
    <main className="hero" id="home">
      <div className="hero-photo" aria-hidden="true"/>
      <div className="hero-content">
        <p className="eyebrow">SCHOOL DOCUMENT SERVICES</p>
        <h1>School Document<br className="desktop-break"/> Request Management System</h1>
        <h2>“Request. Track. Receive.”</h2>
        <p className="hero-description">A fast, secure, and convenient way to request your school credentials and documents online.</p>
        <SearchTrack/>
        <div className="feature-grid">{features.map(item => <Feature key={item.title} {...item}/>)}</div>
      </div>
      <div className="hero-bottom-swoosh" aria-hidden="true"/>
    </main>
  );
}

function InfoSections() {
  const [expanded, setExpanded] = useState(0);
  return (
    <div className="info-sections">
      <section className="info-section about-section" id="about">
        <div className="section-heading"><span className="section-kicker">ABOUT RSST</span><h2>School documents, made simpler.</h2><p>A convenient online starting point for requesting, monitoring, and receiving your school credentials.</p></div>
        <div className="about-points">
          <article className="about-point"><span><Zap/></span><div><h3>Simple process</h3><p>Find the document you need and follow your request status in one place.</p></div></article>
          <article className="about-point"><span><ShieldCheck/></span><div><h3>Reliable service</h3><p>Clear request updates help you stay informed throughout processing.</p></div></article>
          <article className="about-point"><span><BellRing/></span><div><h3>Helpful updates</h3><p>Stay aware of important changes to your document request.</p></div></article>
        </div>
      </section>

      <section className="info-section documents-section" id="documents">
        <div className="section-heading"><span className="section-kicker">DOCUMENT SERVICES</span><h2>Available Documents</h2><p>Common school credentials you may request through the system.</p></div>
        <div className="document-grid">{documentTypes.map(({ icon: Icon, title, note }) => <article className="document-card" key={title}><span className="document-icon"><Icon/></span><div><h3>{title}</h3><p>{note}</p></div><ArrowUpRight className="document-arrow"/></article>)}</div>
      </section>

      <section className="info-section faq-section" id="faqs">
        <div className="section-heading"><span className="section-kicker">NEED HELP?</span><h2>Frequently Asked Questions</h2><p>Quick answers about school document requests.</p></div>
        <div className="faq-list">{faqs.map(({ q, a }, index) => <article className={`faq-item ${expanded === index ? "expanded" : ""}`} key={q}><button type="button" className="faq-question" onClick={() => setExpanded(expanded === index ? -1 : index)} aria-expanded={expanded === index}><span>{q}</span><ChevronDown/></button>{expanded === index && <p className="faq-answer">{a}</p>}</article>)}</div>
      </section>

      <section className="info-section contact-section" id="contact">
        <div><span className="section-kicker">GET IN TOUCH</span><h2>Need assistance?</h2><p>Contact your school registrar or document services office for help with your request.</p></div>
        <div className="contact-items"><span><Mail/> School Registrar</span><span><Phone/> Contact the school office</span><span><MapPin/> School Document Services</span></div>
      </section>
      <footer className="site-footer">© {new Date().getFullYear()} RSST · School Document Request System</footer>
    </div>
  );
}

export default function App() {
   const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setShowScrollTop(window.scrollY > 300);
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <div className="page-shell">
      <section className="hero-card">
        <Header />
        <Hero />
      </section>

      <InfoSections />

      {/* RSST AI ASSISTANT */}
      {/* <AssistantWidget />  note: remove the {} start to end*/}

      {/* SCROLL TO TOP */}
      <button
        type="button"
        className={`scroll-top-button ${
          showScrollTop ? "visible" : ""
        }`}
        onClick={scrollToTop}
        aria-label="Scroll to top"
        title="Back to top"
      >
        <ArrowUp size={23} />
      </button>
    </div>
  );

}