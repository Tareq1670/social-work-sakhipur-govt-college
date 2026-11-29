import Link from "next/link";
import ProfileEdit from "@/components/profile/ProfileEdit";

export const metadata = {
  title: "প্রোফাইল সম্পাদনা — সখিপুর সরকারি কলেজ সমাজকর্ম বিভাগ",
};

export default function ProfileEditPage() {
  return (
    <div className="profile-page">
      <header className="profile-identity">
        <div className="profile-identity-main">
          <div className="profile-identity-text">
            <h1>প্রোফাইল সম্পাদনা</h1>
            <p className="profile-identity-sub">
              ব্যক্তিগত তথ্য, নিরাপত্তা ও অ্যাকাউন্ট সেটিংস — সবকিছু এক জায়গায়
              পরিচালনা করুন।
            </p>
          </div>
        </div>
        <div className="profile-identity-side">
          <Link className="btn btn-outline" href="/profile">
            প্রোফাইলে ফিরে যান
          </Link>
        </div>
      </header>

      <ProfileEdit />
    </div>
  );
}
