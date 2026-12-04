import { responderPdf } from "@/lib/curriculo-pdf";

export const revalidate = 3600;
export const GET = () => responderPdf("en");
