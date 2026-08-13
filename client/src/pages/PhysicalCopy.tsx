import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, BookOpen, CheckCircle2, ExternalLink, PackageCheck, Printer, Truck } from "lucide-react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";

const PACKAGE_FEATURES = [
  "A professionally prepared, print-ready journal PDF",
  "A bound physical copy created on demand",
  "Family delivery details confirmed before fulfillment",
  "Shipment tracking shared once the printer dispatches the order",
];

export default function PhysicalCopy() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <nav className="border-b border-border bg-card/80 backdrop-blur-md">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <button onClick={() => navigate("/")} className="flex items-center gap-2.5 text-left">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <BookOpen className="h-5 w-5 text-primary-foreground" />
            </span>
            <span className="text-lg font-bold text-foreground">UOA Journal Portal</span>
          </button>
          <Button variant="outline" size="sm" onClick={() => navigate("/login")}>Sign In</Button>
        </div>
      </nav>

      <main className="container mx-auto max-w-5xl px-4 py-12 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-1.5 text-sm font-medium text-accent">
            <Printer className="h-4 w-4" /> Family keepsake edition
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-foreground md:text-5xl">Keep the journal journey in print.</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Turn a student’s reflections into a physical journal copy for the family to keep, share, and revisit.
          </p>
        </motion.div>

        <div className="mt-12 grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <Card className="p-7 shadow-sm">
            <h2 className="text-2xl font-semibold text-foreground">Family physical-copy package</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              The package price is <strong className="text-foreground">$99 USD</strong>. The UOA team confirms the family delivery address and fulfillment options before a copy is sent.
            </p>
            <div className="mt-6 space-y-4">
              {PACKAGE_FEATURES.map((feature) => (
                <div key={feature} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <span className="text-sm text-foreground">{feature}</span>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="gap-2">
                <a href="mailto:Contact@universaloneacademy.com?subject=Physical%20Journal%20Copy%20Request">
                  Request a family copy <PackageCheck className="h-4 w-4" />
                </a>
              </Button>
              <Button variant="outline" onClick={() => navigate("/")}>Return home</Button>
            </div>
          </Card>

          <Card className="overflow-hidden border-primary/20 bg-primary text-primary-foreground shadow-md">
            <div className="p-7">
              <p className="text-sm font-medium text-primary-foreground/80">Family price</p>
              <div className="mt-2 flex items-end gap-2">
                <span className="text-5xl font-bold">$99</span>
                <span className="mb-1 text-sm text-primary-foreground/80">USD</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-primary-foreground/80">A thoughtful way to preserve the student-athlete experience beyond the screen.</p>
            </div>
            <div className="border-t border-primary-foreground/15 bg-primary-foreground/10 p-6">
              <div className="flex items-center gap-3">
                <Truck className="h-5 w-5" />
                <p className="text-sm font-medium">Printed on demand and prepared for family delivery</p>
              </div>
            </div>
          </Card>
        </div>

        <section className="mt-12">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold text-foreground">Recommended print-on-demand partners</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              These providers support production workflows where a print-ready PDF is supplied, a single book is printed on demand, and the finished copy is shipped to the recipient.
            </p>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <Card className="p-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg font-semibold text-foreground">Lulu Print API</h3>
                <Printer className="h-5 w-5 text-primary" />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Recommended starting point. Lulu documents PDF interior and cover-file printing, white-label fulfillment, and a global print network.
              </p>
              <Button asChild variant="outline" size="sm" className="mt-5 gap-2">
                <a href="https://www.lulu.com/sell/sell-on-your-site/print-api" target="_blank" rel="noreferrer">
                  View Lulu Print API <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Button>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg font-semibold text-foreground">Bookvault</h3>
                <Truck className="h-5 w-5 text-accent" />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                An API-first direct-to-reader option that supports connecting a custom website to book printing and fulfillment workflows.
              </p>
              <Button asChild variant="outline" size="sm" className="mt-5 gap-2">
                <a href="https://help.bookvault.app/can-i-connect-my-website-to-bookvault-to-print-and-fulfill-orders" target="_blank" rel="noreferrer">
                  View Bookvault fulfillment <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Button>
            </Card>
          </div>
        </section>

        <button onClick={() => navigate("/")} className="mx-auto mt-10 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to UOA Journal Portal
        </button>
      </main>
    </div>
  );
}
