export const imageUploader = async (image) => {
  const formData = new FormData();
  formData.append("image", image);

  let res;
  try {
    res = await fetch(
      `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_KEY}`,
      {
        method: "POST",
        body: formData,
      }
    );
  } catch (error) {
    throw new Error("ছবি আপলোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।", {
      cause: error,
    });
  }

  // ImageBB occasionally answers with an HTML error/rate-limit page instead of
  // JSON. Read the body as text and decode defensively so that never surfaces
  // as a raw `SyntaxError: Unexpected token …`.
  const text = await res.text();

  let result = null;
  if (text.trim()) {
    try {
      result = JSON.parse(text);
    } catch {
      throw new Error("ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।");
    }
  }

  const data = result?.data;
  if (!res.ok || !data) {
    throw new Error(
      result?.error?.message || "ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।"
    );
  }

  return data;
};
