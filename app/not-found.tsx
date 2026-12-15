import Link from "next/link";
import { Page } from "@/components/Page";

export default function NotFound() {
  return (
    <Page>
      <div data-keepout="0">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">unconnected net</h1>
      <p className="mt-4 text-lg text-muted">There is no page at this address.</p>
      <Link href="/" className="mt-6 inline-block py-2 text-copper underline underline-offset-4">Back to the board</Link>
      </div>
    </Page>
  );
}
