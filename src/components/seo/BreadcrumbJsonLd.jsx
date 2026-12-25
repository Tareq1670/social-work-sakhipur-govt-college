import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export default function BreadcrumbJsonLd({ items }) {
  return <JsonLd data={breadcrumbJsonLd(items)} />;
}
