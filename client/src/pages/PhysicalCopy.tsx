import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, BookOpen, CheckCircle2, ExternalLink, PackageCheck, Printer, ShieldCheck, Truck } from "lucide-react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const PACKAGE_FEATURES = [
  "A professionally prepared, print-ready journal PDF",
  "A bound physical copy created on demand",
  "Family delivery details confirmed before fulfillment",
  "Shipment tracking shared once the printer dispatches the order",
];

export default function PhysicalCopy() {
  const [, navigate] = useLocation();
  const [form, setForm] = useState({
    purchaserName: "", purchaserEmail: "", studentName: "", recipientName: "",
    shippingAddress: "", shippingCity: "", shippingRegion: "", shippingPostalCode: "", shippingCountry: "US", phone: "",
  });
  const [requestSaved, setRequestSaved] = useState(false);
  const requestOrder = trpc.physicalCopy.request.useMutation({
    onSuccess: (data) => {
      if (data.checkoutMode === "checkout" && data.checkoutUrl) {
        window.open(data.checkoutUrl, "_blank", "noopener,noreferrer");
        toast.success("Opening secure checkout in a new tab");
      } else {
        setRequestSaved(true);
      }
    },
    onError: (error) => toast.error(error.message || "Could not save the family copy request"),
  });
  const update = (field: keyof typeof form, value: string) => setForm(current => ({ ...current, [field]: value }));
  const submitDraft = (event: React.FormEvent) => {
    event.preventDefault();
    requestOrder.mutate({
      ...form,
      recipientName: form.recipientName || undefined,
      shippingAddress: form.shippingAddress || undefined,
      shippingCity: form.shippingCity || undefined,
      shippingRegion: form.shippingRegion || undefined,
      shippingPostalCode: form.shippingPostalCode || undefined,
      phone: form.phone || undefined,
    });
  };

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
              The package price is <strong className="text-foreground">$99 USD</strong>. Save the family delivery details below; checkout stays in draft until UOA activates Stripe.
            </p>
            <div className="mt-6 space-y-4">
              {PACKAGE_FEATURES.map((feature) => (
                <div key={feature} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <span className="text-sm text-foreground">{feature}</span>
                </div>
              ))}
            </div>
            <div className="mt-7 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-foreground">
              <div className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" /><span><strong>Draft checkout:</strong> your request can be saved now, but no payment is collected and no order is sent to a printer until UOA activates payments.</span></div>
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
          <Card className="mx-auto max-w-3xl p-7 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-foreground">Family copy request</h2>
                <p className="mt-2 text-sm text-muted-foreground">Provide the delivery details now. This is a saved draft request, not a payment form.</p>
              </div>
              <PackageCheck className="h-6 w-6 text-primary" />
            </div>
            {requestSaved ? (
              <div className="mt-6 rounded-lg border border-accent/30 bg-accent/10 p-5 text-sm text-foreground">
                <CheckCircle2 className="mb-2 h-6 w-6 text-accent" />
                <p className="font-semibold">Your draft request was saved.</p>
                <p className="mt-1 text-muted-foreground">No payment has been taken. The UOA team will contact you at the email provided when checkout and fulfillment are activated.</p>
              </div>
            ) : (
              <form onSubmit={submitDraft} className="mt-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2"><Label htmlFor="purchaserName">Your name</Label><Input id="purchaserName" value={form.purchaserName} onChange={event => update("purchaserName", event.target.value)} required /></div>
                  <div className="space-y-2"><Label htmlFor="purchaserEmail">Your email</Label><Input id="purchaserEmail" type="email" value={form.purchaserEmail} onChange={event => update("purchaserEmail", event.target.value)} required /></div>
                  <div className="space-y-2"><Label htmlFor="studentName">Student name</Label><Input id="studentName" value={form.studentName} onChange={event => update("studentName", event.target.value)} required /></div>
                  <div className="space-y-2"><Label htmlFor="recipientName">Recipient name</Label><Input id="recipientName" value={form.recipientName} onChange={event => update("recipientName", event.target.value)} placeholder="Family member receiving the copy" /></div>
                </div>
                <div className="space-y-2"><Label htmlFor="shippingAddress">Delivery address</Label><Textarea id="shippingAddress" value={form.shippingAddress} onChange={event => update("shippingAddress", event.target.value)} placeholder="Street address, apartment, or other delivery instructions" rows={3} /></div>
                <div className="grid gap-4 sm:grid-cols-3"><div className="space-y-2"><Label htmlFor="shippingCity">City</Label><Input id="shippingCity" value={form.shippingCity} onChange={event => update("shippingCity", event.target.value)} /></div><div className="space-y-2"><Label htmlFor="shippingRegion">State / region</Label><Input id="shippingRegion" value={form.shippingRegion} onChange={event => update("shippingRegion", event.target.value)} /></div><div className="space-y-2"><Label htmlFor="shippingPostalCode">Postal code</Label><Input id="shippingPostalCode" value={form.shippingPostalCode} onChange={event => update("shippingPostalCode", event.target.value)} /></div></div>
                <div className="flex flex-col gap-3 sm:flex-row"><Button type="submit" className="gap-2" disabled={requestOrder.isPending}>{requestOrder.isPending ? "Saving draft..." : "Save $99 family copy request"}<PackageCheck className="h-4 w-4" /></Button><Button type="button" variant="outline" onClick={() => navigate("/")}>Return home</Button></div>
              </form>
            )}
          </Card>
        </section>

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
