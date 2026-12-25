import Image from "next/image";

export default function FooterBrand() {
  return (
    <div className="footer-brand">
      <span className="footer-brand-mark">
        <Image
          src="/Images/Logo-Social.jpg"
          alt="সমাজকর্ম বিভাগ, সখিপুর সরকারি কলেজের প্রতীক"
          width={48}
          height={48}
          sizes="48px"
        />
      </span>
      <div>
        <strong>সমাজকর্ম বিভাগ</strong>
        <span>সখিপুর সরকারি কলেজ (সরকারি মুজিব কলেজ)</span>
      </div>
    </div>
  );
}
