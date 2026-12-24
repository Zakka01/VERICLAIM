import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Beam, SectionHead, VcShell } from "@/components/vc-shell";
import { button, title, wrap } from "@/components/vc-ui";

export default function NotFound() {
  return (
    <VcShell>
      <section className="vc-dark relative flex flex-1 flex-col overflow-hidden">
        <Beam size="sm" />
        <div className={`${wrap} relative flex flex-1 flex-col pb-24 pt-28`}>
          <SectionHead dark label="Not found" index="404" name="Missing" />
          <div className="flex flex-1 flex-col items-center justify-center py-24 text-center">
            <h1 className={`${title} text-[clamp(2.6rem,5.6vw,4.6rem)] leading-[1.04] text-white`}>
              No claim
              <br />
              on file here.
            </h1>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link href="/claims/new" className={button.cream}>
                Start a claim
                <ArrowRight aria-hidden="true" />
              </Link>
              <Link href="/" className={button.ghost}>
                Homepage
              </Link>
            </div>
          </div>
        </div>
      </section>
    </VcShell>
  );
}
