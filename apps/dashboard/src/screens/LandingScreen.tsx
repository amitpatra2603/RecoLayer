import Link from 'next/link';
import Image from 'next/image';
import {
  Users,
  TrendingUp,
  LayoutGrid,
  Brain,
  Zap,
  LineChart,
  ArrowRight,
  CheckCircle2,
  Code2,
  Database,
  Layers,
} from 'lucide-react';
import { LandingNav } from '@/components/ui/organisms';
import { Button, Badge } from '@/components/design-system/ui';

const features = [
  {
    icon: Users,
    title: 'Personalised Recommendations',
    description:
      'Advanced collaborative filtering and content-based algorithms that understand exactly what your customers want before they do.',
    stats: [
      { label: 'CTR Boost', value: '+24%', accent: true },
      { label: 'Latency', value: '0.2s', accent: false },
      { label: 'Processing', value: 'Real-time', accent: false },
    ],
    span: 'md:col-span-8',
  },
  {
    icon: TrendingUp,
    title: 'Cross-Sell & Upsell',
    description:
      'Intelligently bundle products and suggest premium alternatives directly in the cart flow.',
    quote: '"Boost average order value by 18% instantly."',
    span: 'md:col-span-4',
    dark: true,
  },
  {
    icon: LayoutGrid,
    title: 'Smart Widgets',
    description:
      'Low-code embeddable UI components that adapt to your brand\'s look and feel effortlessly.',
    span: 'md:col-span-4',
  },
  {
    icon: Brain,
    title: 'Explainable AI',
    description:
      'No more "black box" models. Understand exactly why a product was recommended with transparent logic reporting.',
    codeSnippet: `{\n  "reason": "bought_together",\n  "affinity": 0.94,\n  "segment": "tech_enthusiast"\n}`,
    span: 'md:col-span-8',
  },
];

const howItWorksSteps = [
  {
    step: '01',
    icon: Code2,
    title: 'Install the SDK',
    description:
      'Add a single script tag or npm package to your storefront. Works with Shopify, WooCommerce, or any custom stack.',
  },
  {
    step: '02',
    icon: Database,
    title: 'Send Events',
    description:
      'Track user behaviours — product views, add-to-cart, purchases — with our lightweight event API.',
  },
  {
    step: '03',
    icon: Zap,
    title: 'Get Recommendations',
    description:
      'Our AI engine processes events in real-time and serves personalised recommendations via a simple REST call.',
  },
  {
    step: '04',
    icon: LineChart,
    title: 'Measure Impact',
    description:
      'Your merchant dashboard shows conversion uplift, CTR, and revenue attribution for every recommendation.',
  },
];

const brandLogos = [
  { name: 'EcoHaven', logo: '/logos/ecohaven.png', darkBg: false },
  { name: 'Aura Collective', logo: '/logos/aura-collective.png', darkBg: true },
];

export function LandingScreen() {
  return (
    <div className="bg-ki-surface min-h-screen">
      <LandingNav />

      {/* Hero */}
      <header className="hero-gradient pt-40 pb-24 md:pt-56 md:pb-40 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 flex flex-col items-center text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ki-primary/10 border border-ki-primary/20 text-ki-primary mb-8">
            <Zap className="w-3.5 h-3.5" />
            <span className="font-geist text-sm font-medium">Powered by Advanced Explainable AI</span>
          </div>

          <h1 className="font-geist text-5xl md:text-6xl font-bold text-ki-on-surface max-w-4xl leading-tight mb-6 tracking-tight">
            Plug intelligence into your{' '}
            <span className="text-ki-primary italic">ecommerce</span>.
          </h1>

          <p className="font-inter text-lg text-ki-on-surface-variant max-w-2xl mb-12 leading-relaxed">
            Deliver personalised recommendations, smart upsells, and behaviour-driven insights at
            scale. Turn raw user events into higher conversion rates with zero effort.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Button variant="primary" size="xl" asChild>
              <Link href="/register">
                Get Started Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <Button variant="outline" size="xl" asChild>
              <Link href="#how-it-works">Watch how it works</Link>
            </Button>
          </div>
        </div>

        {/* Glow decoration */}
        <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-[120%] h-96 opacity-20 bg-ki-primary blur-[120px] rounded-full pointer-events-none" />
      </header>

      {/* Social proof */}
      <section className="py-14 bg-ki-surface-container-low border-y border-ki-outline-variant">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col items-center gap-10">
            <div className="flex flex-col items-center gap-1">
              <p className="font-geist text-xs font-semibold text-ki-on-surface-variant uppercase tracking-widest">
                Trusted by Innovative Brands
              </p>
              <div className="w-8 h-px bg-ki-outline-variant" />
            </div>

            <div className="flex flex-wrap justify-center items-center gap-10 md:gap-20">
              {brandLogos.map((brand) => (
                <div
                  key={brand.name}
                  className="group relative flex items-center justify-center opacity-60 hover:opacity-100 grayscale hover:grayscale-0 transition-all duration-400"
                >
                  <div
                    className={`rounded-xl overflow-hidden shadow-sm group-hover:shadow-md transition-shadow duration-300 ${
                      brand.darkBg ? 'bg-[#1a1a1a]' : 'bg-white'
                    }`}
                  >
                    <Image
                      src={brand.logo}
                      alt={`${brand.name} logo`}
                      width={160}
                      height={80}
                      className="object-contain h-16 w-auto px-4 py-2"
                    />
                  </div>
                </div>
              ))}
            </div>

            <p className="font-inter text-sm text-ki-on-surface-variant text-center">
              Join <span className="font-semibold text-ki-on-surface">500+</span> merchants boosting their sales with intelligent recommendations.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-ki-surface" id="features">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <Badge variant="default" className="mb-4">Features</Badge>
            <h2 className="font-geist text-4xl font-bold text-ki-on-surface mb-4">
              Powerful Features for Growth
            </h2>
            <p className="font-inter text-base text-ki-on-surface-variant max-w-xl mx-auto">
              Scale your operations with automated product discovery and deep-learning insights.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className={`${feature.span} glass-card rounded-2xl p-8 bento-item flex flex-col justify-between min-h-64 ${
                  feature.dark ? 'bg-ki-primary border-ki-primary text-ki-on-primary' : ''
                }`}
              >
                <div>
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center mb-6 ${
                      feature.dark ? 'bg-white/20' : 'bg-ki-primary/10'
                    }`}
                  >
                    <feature.icon
                      className={`w-6 h-6 ${feature.dark ? 'text-white' : 'text-ki-primary'}`}
                    />
                  </div>
                  <h3
                    className={`font-geist text-xl font-semibold mb-2 ${
                      feature.dark ? 'text-ki-on-primary' : 'text-ki-on-surface'
                    }`}
                  >
                    {feature.title}
                  </h3>
                  <p
                    className={`font-inter text-sm leading-relaxed ${
                      feature.dark ? 'text-ki-on-primary/80' : 'text-ki-on-surface-variant'
                    }`}
                  >
                    {feature.description}
                  </p>
                </div>

                {feature.stats && (
                  <div className="mt-8 grid grid-cols-3 gap-4 border-t border-ki-outline-variant pt-6">
                    {feature.stats.map((stat) => (
                      <div key={stat.label} className="text-center">
                        <p
                          className={`font-geist font-bold text-xl ${
                            stat.accent ? 'text-ki-primary' : 'text-ki-secondary'
                          }`}
                        >
                          {stat.value}
                        </p>
                        <p className="font-inter text-xs text-ki-on-surface-variant mt-1">
                          {stat.label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {feature.quote && (
                  <p className="font-inter text-sm italic opacity-60 mt-4">{feature.quote}</p>
                )}

                {feature.codeSnippet && (
                  <div className="mt-6 bg-ki-surface-container-low p-4 rounded-xl border border-ki-outline-variant">
                    <div className="flex gap-1.5 mb-3">
                      <div className="w-3 h-3 rounded-full bg-ki-error/40" />
                      <div className="w-3 h-3 rounded-full bg-ki-secondary/40" />
                      <div className="w-3 h-3 rounded-full bg-ki-primary/40" />
                    </div>
                    <pre className="font-geist text-xs text-ki-on-surface-variant whitespace-pre-wrap">
                      {feature.codeSnippet}
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-ki-surface-container-low border-y border-ki-outline-variant" id="how-it-works">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <Badge variant="default" className="mb-4">How It Works</Badge>
            <h2 className="font-geist text-4xl font-bold text-ki-on-surface mb-4">
              Up and running in minutes
            </h2>
            <p className="font-inter text-base text-ki-on-surface-variant max-w-xl mx-auto">
              Four simple steps to transform your storefront with intelligent recommendations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorksSteps.map((step, i) => (
              <div key={step.step} className="relative flex flex-col gap-4">
                {i < howItWorksSteps.length - 1 && (
                  <div className="hidden lg:block absolute top-6 left-full w-full h-px bg-ki-outline-variant -translate-y-1/2 z-0" />
                )}
                <div className="relative z-10 w-12 h-12 rounded-xl bg-ki-primary-fixed flex items-center justify-center">
                  <step.icon className="w-6 h-6 text-ki-primary" />
                </div>
                <div>
                  <span className="font-geist text-xs font-bold text-ki-primary/60 tracking-widest">
                    STEP {step.step}
                  </span>
                  <h3 className="font-geist text-lg font-semibold text-ki-on-surface mt-1 mb-2">
                    {step.title}
                  </h3>
                  <p className="font-inter text-sm text-ki-on-surface-variant leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="py-24 bg-ki-surface overflow-hidden" id="about">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
          <div>
            <Badge variant="default" className="mb-6">About RecoLayer</Badge>
            <h2 className="font-geist text-4xl font-bold text-ki-primary mb-8 leading-tight">
              From Raw Data to Actionable Insights
            </h2>
            <div className="space-y-4 font-inter text-base text-ki-on-surface leading-relaxed">
              <p>
                At RecoLayer, we believe that &quot;Amazon-level&quot; personalised shopping experiences
                shouldn&apos;t be reserved for the giants of retail. Every merchant, regardless of size,
                deserves access to the transformative power of predictive analytics.
              </p>
              <p>
                We solve the most critical problem in modern ecommerce: the data chasm. You have the
                raw event data — clicks, views, purchases — but turning that into a seamless customer
                journey is a technical hurdle most teams can&apos;t clear alone.
              </p>
            </div>
            <div className="flex items-center gap-3 mt-8 pt-6 border-t border-ki-outline-variant">
              <div className="flex -space-x-2">
                {['bg-ki-primary', 'bg-ki-secondary', 'bg-ki-tertiary'].map((bg, i) => (
                  <div key={i} className={`w-8 h-8 rounded-full ${bg} border-2 border-white`} />
                ))}
              </div>
              <span className="font-inter text-sm text-ki-on-surface-variant">
                Trusted by 500+ global brands.
              </span>
            </div>
          </div>

          <div className="space-y-8">
            {[
              {
                icon: LineChart,
                title: 'Unified Data Ingestion',
                description:
                  'Connect your Shopify, Adobe, or custom backend in minutes with our robust SDKs.',
              },
              {
                icon: Zap,
                title: 'Low-Latency Serving',
                description:
                  'Sub-50ms recommendation responses, even under peak load. Never slow down a checkout.',
              },
              {
                icon: CheckCircle2,
                title: 'Explainable Outputs',
                description:
                  'Every recommendation comes with a machine-readable reason — great for audits and trust.',
              },
            ].map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex gap-4">
                <div className="shrink-0 w-12 h-12 rounded-full bg-ki-surface-container-lowest border border-ki-outline-variant flex items-center justify-center shadow-sm">
                  <Icon className="w-5 h-5 text-ki-primary" />
                </div>
                <div>
                  <h4 className="font-geist text-base font-semibold text-ki-on-surface mb-1">
                    {title}
                  </h4>
                  <p className="font-inter text-sm text-ki-on-surface-variant">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-ki-primary relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <h2 className="font-geist text-4xl md:text-5xl font-bold text-ki-on-primary mb-6">
            Ready to boost your conversions?
          </h2>
          <p className="font-inter text-lg text-ki-on-primary/80 mb-10 max-w-2xl mx-auto">
            Start your 14-day free trial today. No credit card required.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="xl"
              className="bg-white text-ki-primary hover:bg-ki-primary-fixed shadow-xl"
              asChild
            >
              <Link href="/register">
                Start Free Trial
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <Button variant="ghost" size="xl" className="text-ki-on-primary hover:bg-white/10" asChild>
              <Link href="/login">Sign in to dashboard</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ki-inverse-surface py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-ki-primary rounded flex items-center justify-center">
              <Layers className="w-3 h-3 text-ki-on-primary" />
            </div>
            <span className="font-geist font-bold text-ki-inverse-on-surface">RecoLayer</span>
          </div>
          <p className="font-inter text-sm text-ki-inverse-on-surface/60">
            © 2026 RecoLayer. All rights reserved.
          </p>
          <div className="flex gap-6">
            {['Privacy', 'Terms', 'Docs'].map((item) => (
              <Link
                key={item}
                href="#"
                className="font-inter text-sm text-ki-inverse-on-surface/60 hover:text-ki-inverse-on-surface transition-colors"
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
