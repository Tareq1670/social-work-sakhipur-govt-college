import Icon from "@/components/Icon";

export default function LoginModal({ onClose }) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="login-modal" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="বন্ধ করুন"><Icon name="x"/></button>
        <div className="modal-icon"><Icon name="graduation" size={28}/></div>
        <span>বিভাগীয় পোর্টাল</span>
        <h2>আপনার অ্যাকাউন্টে লগইন করুন</h2>
        <label>ইমেইল বা স্টুডেন্ট আইডি<input placeholder="আপনার আইডি লিখুন"/></label>
        <label>পাসওয়ার্ড<input type="password" placeholder="••••••••"/></label>
        <div className="login-options"><label><input type="checkbox"/> মনে রাখুন</label><button>পাসওয়ার্ড ভুলে গেছেন?</button></div>
        <button className="modal-submit" onClick={onClose}>লগইন করুন <Icon name="arrow" size={18}/></button>
        <p>অ্যাকাউন্ট নেই? <button>নিবন্ধন করুন</button></p>
      </div>
    </div>
  );
}
