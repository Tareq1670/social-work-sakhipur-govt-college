"use client";

import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import FooterBrand from "@/components/shared/FooterBrand";
import { scrollTo } from "@/lib/scrollTo";

export default function SiteFooter() {
  const router = useRouter();

  return (
    <footer id="contact">
      <div className="container footer-grid">
        <div className="footer-about">
          <FooterBrand />
          <p>সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ (সরকারি মুজিব কলেজ) — Social Work Department, Sakhipur Govt. College। শিক্ষা, গবেষণা ও মানবিক মূল্যবোধের মাধ্যমে দক্ষ ও দায়িত্বশীল সমাজকর্মী গড়ে তোলাই আমাদের অঙ্গীকার।</p>
          <div className="socials"><button aria-label="Facebook"><Icon name="facebook" size={18}/></button><button aria-label="ওয়েবসাইট"><Icon name="globe" size={18}/></button><button aria-label="ইমেইল"><Icon name="mail" size={18}/></button></div>
        </div>
        <div className="footer-links"><h3>গুরুত্বপূর্ণ লিংক</h3><button onClick={() => scrollTo("notices")}>নোটিশ বোর্ড</button><button onClick={() => scrollTo("blogs")}>ব্লগ ও প্রকাশনা</button><button onClick={() => scrollTo("quick-access")}>অ্যাসাইনমেন্ট</button><button onClick={() => scrollTo("routine")}>ক্লাস রুটিন</button></div>
        <div className="footer-links"><h3>একাডেমিক</h3><button>জাতীয় বিশ্ববিদ্যালয়</button><button>শিক্ষা মন্ত্রণালয়</button><button>মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর</button><button onClick={() => router.push("/department-info")}>বিভাগ পরিচিতি</button></div>
        <div className="contact-info"><h3>যোগাযোগ</h3><p><Icon name="map" size={18}/><span>সখিপুর সরকারি কলেজ<br/>সখিপুর, টাঙ্গাইল-১৯৫০</span></p><p><Icon name="phone" size={18}/><span>+৮৮০ ২৯৯৭৭-৮৩১২৫</span></p><p><Icon name="mail" size={18}/><span>socialwork@sgc.edu.bd</span></p></div>
      </div>
      <div className="container footer-bottom"><span>© ২০২৫ সমাজকর্ম বিভাগ, সখিপুর সরকারি কলেজ</span><span>তথ্যপ্রযুক্তিতে শিক্ষার অগ্রযাত্রা</span></div>
    </footer>
  );
}
