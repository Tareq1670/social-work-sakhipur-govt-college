"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import FooterBrand from "@/components/shared/FooterBrand";

export default function SiteFooter() {
  return (
    <footer id="contact">
      <div className="container footer-grid">
        <div className="footer-about">
          <FooterBrand />
          <p>সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ (সরকারি মুজিব কলেজ) — Social Work Sakhipur Government College। শিক্ষা, গবেষণা ও মানবিক মূল্যবোধের মাধ্যমে দক্ষ ও দায়িত্বশীল সমাজকর্মী গড়ে তোলাই আমাদের অঙ্গীকার।</p>
          <div className="socials"><button aria-label="Facebook"><Icon name="facebook" size={18}/></button><button aria-label="ওয়েবসাইট"><Icon name="globe" size={18}/></button><button aria-label="ইমেইল"><Icon name="mail" size={18}/></button></div>
        </div>
        <div className="footer-links"><h3>গুরুত্বপূর্ণ লিংক</h3><Link href="/notices">নোটিশ বোর্ড</Link><Link href="/blogs">ব্লগ ও প্রকাশনা</Link><Link href="/assignments">অ্যাসাইনমেন্ট</Link><Link href="/routine">ক্লাস রুটিন</Link></div>
        <div className="footer-links"><h3>একাডেমিক</h3><button>জাতীয় বিশ্ববিদ্যালয়</button><button>শিক্ষা মন্ত্রণালয়</button><button>মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর</button><Link href="/department-info">বিভাগ পরিচিতি</Link></div>
        <div className="contact-info"><h3>যোগাযোগ</h3><p><Icon name="map" size={18}/><span>সখীপুর সরকারি কলেজ<br/>সখীপুর, টাঙ্গাইল-১৯৫০</span></p><p><Icon name="phone" size={18}/><span>+৮৮০ ২৯৯৭৭-৮৩১২৫</span></p><p><Icon name="mail" size={18}/><span>socialwork@sgc.edu.bd</span></p></div>
      </div>
      <div className="container footer-bottom"><span>© ২০২৫ সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ</span><span>তথ্যপ্রযুক্তিতে শিক্ষার অগ্রযাত্রা</span></div>
    </footer>
  );
}
