import {
  Github,
  Download as DownloadIcon,
  Code2,
  MessagesSquare,
  GitBranch,
  Blocks,
  Check,
} from 'lucide-react'
import { Head } from '@crax/seo'
import HeroLogo from '@/components/hero-logo'

/* ─── Color tokens per feature ─── */
const EDITOR = {
  glow: 'radial-gradient(circle, rgba(103,232,249,0.45) 0%, rgba(34,211,238,0.25) 35%, transparent 65%)',
  iconBg: 'bg-cyan-500/10',
  iconColor: 'text-cyan-400',
  tiltClass: 'feature-image-tilt-left',
}

const CHAT = {
  glow: 'radial-gradient(circle, rgba(216,180,254,0.45) 0%, rgba(167,139,250,0.25) 35%, transparent 65%)',
  iconBg: 'bg-violet-500/10',
  iconColor: 'text-violet-400',
  tiltClass: 'feature-image-tilt-right',
}

const GIT = {
  glow: 'radial-gradient(circle, rgba(110,231,183,0.45) 0%, rgba(52,211,153,0.25) 35%, transparent 65%)',
  iconBg: 'bg-emerald-500/10',
  iconColor: 'text-emerald-400',
  tiltClass: 'feature-image-tilt-left',
}

const PLUGINS = {
  glow: 'radial-gradient(circle, rgba(252,211,77,0.45) 0%, rgba(251,191,36,0.25) 35%, transparent 65%)',
  iconBg: 'bg-amber-500/10',
  iconColor: 'text-amber-400',
  tiltClass: 'feature-image-tilt-right',
}

/* ─── Components ─── */

function Navbar() {
  return (
    <nav className="flex items-center justify-between px-6 py-5 max-w-7xl mx-auto animate-fade-up">
      <div className="flex items-center gap-2.5">
        <img src="/lazier-logo.svg" alt="Lazier" width={32} height={32} className="rounded-lg" />
        <span className="text-base font-semibold tracking-tight text-white">Lazier</span>
      </div>

      <div className="hidden md:flex items-center gap-8 text-sm text-white/50">
        <a href="/" className="hover:text-white transition-colors duration-200">Home</a>
        <a href="#pricing" className="hover:text-white transition-colors duration-200">Pricing</a>
        <a href="#" className="hover:text-white transition-colors duration-200">Docs</a>
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-amber-400 transition-colors duration-200"
        >
          GitHub
        </a>
      </div>

      <button
        disabled
        className="flex items-center gap-2 rounded-lg bg-violet-600/40 px-4 py-2 text-sm font-medium text-white/50 cursor-not-allowed"
      >
        Download
        <DownloadIcon style={{ width: '0.875rem', height: '0.875rem' }} />
      </button>
    </nav>
  )
}

function Hero() {
  return (
    <section className="relative px-6 pt-16 pb-28 overflow-hidden">
      {/* Subtle ambient glow */}
      <div
        className="absolute top-0 right-1/4 w-[500px] h-[500px] rounded-full blur-[100px] pointer-events-none opacity-60"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 65%)' }}
      />

      <div className="relative max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center pt-20">
          <div className="space-y-8">
            <div className="space-y-5">
              <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-bold tracking-tight leading-[1.05] animate-fade-up">
                <span className="text-white">A coding harness with an AI</span>
                <br />
                <span style={{ color: '#a78bfa' }}>engineering team built in.</span>
              </h1>
              <p className="text-lg text-white/60 max-w-lg leading-relaxed animate-fade-up-delay-1">
                Lazier routes work to specialized agents for planning, implementation, context, and testing. Each role uses the model best suited for the job, giving you higher quality at lower cost without any manual figure outs on your end.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 animate-fade-up-delay-2">
              <button
                disabled
                className="flex items-center gap-2 rounded-lg bg-violet-600/40 px-6 py-3 text-base font-semibold text-white/50 cursor-not-allowed"
              >
                Download for Linux
                <DownloadIcon style={{ width: '1rem', height: '1rem' }} />
              </button>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 px-6 py-3 text-base font-medium text-amber-300 transition-all duration-150 ease-out hover:from-amber-500/30 hover:to-yellow-500/30 hover:text-amber-200 active:scale-[0.97]"
              >
                View on GitHub
                <Github style={{ width: '1rem', height: '1rem' }} />
              </a>
            </div>

            <div className="flex items-center gap-2.5 text-sm text-white/40 animate-fade-up-delay-3">
              <span className="inline-block size-1.5 rounded-full bg-emerald-400" />
              <span>Linux ready</span>
              <span className="text-white/15">|</span>
              <span>macOS and Windows coming soon</span>
            </div>
          </div>

          <div className="relative flex items-center justify-center animate-fade-up-delay-2">
            <HeroLogo />
          </div>
        </div>
      </div>
    </section>
  )
}

function PricingSection() {
  return (
    <section id="pricing" className="py-28 px-6">
      <div className="max-w-xl mx-auto text-center space-y-6">
        <p className="text-xs font-semibold tracking-[0.2em] text-violet-400 uppercase">Pricing</p>
        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">Free and open source</h2>
        <p className="text-white/60 leading-relaxed max-w-md mx-auto">
          Lazier is completely free while in beta. No credit card required.
        </p>
      </div>
    </section>
  )
}

interface FeatureSectionProps {
  title: string
  description: string
  wins: string[]
  imageSrc: string
  imageAlt: string
  icon: React.ReactNode
  theme: typeof EDITOR
}

function FeatureSection({ title, description, wins, imageSrc, imageAlt, icon, theme }: FeatureSectionProps) {
  return (
    <section className="py-24">
      {/* Text content - contained */}
      <div className="max-w-6xl mx-auto px-6 space-y-8 pb-12">
        <div className="flex items-center gap-3">
          <div className={`flex items-center justify-center size-10 rounded-lg ${theme.iconBg}`}>
            {icon}
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">{title}</h2>
        </div>
        <p className="text-base leading-relaxed text-white/60 max-w-xl">{description}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 max-w-2xl">
          {wins.map((win, i) => (
            <div key={i} className="flex items-start gap-3 text-white/70">
              <Check className={`mt-0.5 size-4 shrink-0 ${theme.iconColor}`} />
              <span className="text-sm leading-relaxed">{win}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Image - large but contained, with glow */}
      <div className="relative px-4 sm:px-6">
        <div className="max-w-6xl mx-auto relative">
          <div
            className="absolute -inset-12 rounded-3xl blur-3xl pointer-events-none"
            style={{ background: theme.glow }}
          />
          <img
            src={imageSrc}
            alt={imageAlt}
            className={`${theme.tiltClass} relative w-full`}
          />
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="py-12 px-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          <img src="/lazier-logo.svg" alt="Lazier" width={28} height={28} className="rounded-lg" />
          <span className="text-sm font-medium text-white">Lazier</span>
        </div>

        <div className="flex items-center gap-6 text-sm text-white/40">
          <a href="#" className="hover:text-white transition-colors duration-200">Docs</a>
          <a href="#" className="hover:text-white transition-colors duration-200">GitHub</a>
          <a href="#" className="hover:text-white transition-colors duration-200">Privacy</a>
          <a href="#" className="hover:text-white transition-colors duration-200">Discord</a>
        </div>

        <p className="text-xs text-white/25">MIT License</p>
      </div>
    </footer>
  )
}

export const ogImage = {
  title: 'Lazier',
  description: 'A coding harness with an AI engineering team built in.',
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white antialiased">
      <Head>
        <title>Lazier - A coding harness with an AI engineering team built in</title>
        <meta name="description" content="Lazier is an AI-native desktop coding workspace. A team of specialized agents plans, builds, and reviews your code. Lead plans, Backend builds, Frontend ships, QA verifies. You direct, the team delivers." />
        <meta property="og:title" content="Lazier - AI Engineering Team for Developers" />
        <meta property="og:description" content="An AI-native desktop coding workspace where specialized agents plan, build, and review your code. You direct the team, they deliver the work." />
        <meta property="og:image" content="/og.png" />
        <meta property="og:url" content="https://lazier.app" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Lazier - AI Engineering Team for Developers" />
        <meta name="twitter:description" content="An AI-native desktop coding workspace where specialized agents plan, build, and review your code." />
        <meta name="twitter:image" content="/og.png" />
        <link rel="canonical" href="https://lazier.app" />
      </Head>
      <Navbar />
      <Hero />
      <PricingSection />

      <FeatureSection
        title="Familiar Editor"
        description="A modern coding workspace that feels like home. Explorer, tabs, terminal, and git, everything you already know, with an autonomous team working beside you."
        wins={[
          "Full file explorer with search and context menus",
          "Multi-tab editor with syntax highlighting",
          "Integrated terminal with command history",
          "Status bar shows git branch, plan usage, and session time",
        ]}
        imageSrc="/lazier-main-view.png"
        imageAlt="Lazier editor showing file explorer, code editor, and terminal"
        icon={<Code2 className="size-5 text-cyan-400" />}
        theme={EDITOR}
      />

      <FeatureSection
        title="Chat as Workspace"
        description="Every chat opens as a tab, just like a file. Talk to Lead for planning, Backend for APIs, Frontend for UI, or QA to verify. Each agent handles their specialty."
        wins={[
          "Talk to Lead for planning and architecture",
          "Switch to Backend for API and database work",
          "Frontend agent ships UI and React components",
          "QA verifies everything before it reaches you",
        ]}
        imageSrc="/lazier-chat-view.png"
        imageAlt="Lazier chat interface with agent selector and conversation"
        icon={<MessagesSquare className="size-5 text-violet-400" />}
        theme={CHAT}
      />

      <FeatureSection
        title="Git, Simplified"
        description="Review unified or split diffs, manage branches, and commit with confidence. Your AI team prepares changes for you to approve."
        wins={[
          "Unified and split diff views",
          "Branch management with visual history",
          "Stage, commit, and push from the UI",
          "Review agent-generated changes before merging",
        ]}
        imageSrc="/lazier-git-view.png"
        imageAlt="Lazier git view showing diff and branch management"
        icon={<GitBranch className="size-5 text-emerald-400" />}
        theme={GIT}
      />

      <FeatureSection
        title="Plugins & Agents"
        description="Build your own team. Create custom agents, install plugins, assign skills like Docker or Stripe. Configure models, tools, and permissions for every role."
        wins={[
          "Create custom agents with unique instructions",
          "Install plugins from the marketplace",
          "Assign skills like Docker, Stripe, or Supabase",
          "Fine-tune permissions for filesystem, terminal, and git",
        ]}
        imageSrc="/lazier-agents-plugins-view.png"
        imageAlt="Lazier plugins and agents configuration view"
        icon={<Blocks className="size-5 text-amber-400" />}
        theme={PLUGINS}
      />

      <Footer />
    </div>
  )
}
