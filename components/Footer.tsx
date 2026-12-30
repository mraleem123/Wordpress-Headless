import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div><span className="footer-kicker">Come gently</span><h2>Leave with wonder.</h2></div>
        <div className="footer-links"><Link href="/about">About us</Link><Link href="/visit">Plan a visit</Link><Link href="/news">Field notes</Link><Link href="/blog">Blog</Link><Link href="/contact-us">Contact us</Link></div>
        <div className="newsletter"><label htmlFor="email">Wild stories, occasionally</label><div><input id="email" type="email" placeholder="Email address" /><button>Join</button></div></div>
      </div>
      <div className="footer-bottom"><span>© 2026 Wildfolk Sanctuary</span><span className="footer-legal"><Link href="/terms-of-service">Terms of Service</Link><Link href="/privacy-policy">Privacy Policy</Link></span><span>400 acres · protected wilderness</span></div>
    </footer>
  );
}
