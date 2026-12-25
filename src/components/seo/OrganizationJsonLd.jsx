import JsonLd from "@/components/seo/JsonLd";
import { organizationGraphJsonLd } from "@/lib/seo";

export default function OrganizationJsonLd() {
  return <JsonLd data={organizationGraphJsonLd()} />;
}
