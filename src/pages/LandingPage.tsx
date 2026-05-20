import { useConvexAuth } from "convex/react";
import {
  ArrowRight,
  Globe,
  Heart,
  MessageSquare,
  Shield,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function LandingPage() {
  const { isAuthenticated, isLoading } = useConvexAuth();

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col items-center justify-center px-4 py-20 md:py-32 overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-chart-4/5" />
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-chart-4/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border bg-background/50 backdrop-blur-sm text-xs font-medium">
            <Shield className="size-3.5 text-primary" />
            No censorship. No shadow bans. Just real conversations.
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[0.95]">
            Speak
            <span className="bg-gradient-to-r from-primary via-chart-1 to-chart-4 bg-clip-text text-transparent">
              {" "}freely.
            </span>
            <br />
            Connect
            <span className="bg-gradient-to-r from-chart-4 via-chart-1 to-primary bg-clip-text text-transparent">
              {" "}openly.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Join the social network where every voice matters. Share your
            thoughts, connect with friends, and engage in honest dialogue
            without fear of being silenced.
          </p>

          {/* CTAs */}
          {!isAuthenticated && !isLoading && (
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
              <Button
                size="lg"
                className="text-base h-12 px-8 rounded-full bg-gradient-to-r from-primary to-chart-1 hover:opacity-90 transition-opacity shadow-lg shadow-primary/25"
                asChild
              >
                <Link to="/signup">
                  Join Free
                  <ArrowRight className="size-4 ml-1" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-base h-12 px-8 rounded-full"
                asChild
              >
                <Link to="/login">Sign In</Link>
              </Button>
            </div>
          )}
          {isAuthenticated && (
            <div className="pt-4">
              <Button
                size="lg"
                className="text-base h-12 px-8 rounded-full bg-gradient-to-r from-primary to-chart-1 hover:opacity-90 shadow-lg shadow-primary/25"
                asChild
              >
                <Link to="/feed">
                  Go to Feed
                  <ArrowRight className="size-4 ml-1" />
                </Link>
              </Button>
            </div>
          )}

          {/* Social proof */}
          <div className="flex flex-wrap items-center justify-center gap-8 pt-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-primary" />
              <span>Free to join</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="size-4 text-chart-2" />
              <span>Real-time feed</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="size-4 text-chart-3" />
              <span>Open community</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-28 border-t">
        <div className="container">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary mb-3 tracking-wide uppercase">
              Why OpenVoice
            </p>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
              Built for real people.
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg">
              A platform designed around what matters — authentic connection,
              open dialogue, and community without compromise.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                icon: Shield,
                title: "No Censorship",
                desc: "Express yourself freely. We believe in open dialogue and the marketplace of ideas.",
                gradient: "from-primary/10 to-chart-1/10",
                iconColor: "text-primary",
              },
              {
                icon: MessageSquare,
                title: "Real Conversations",
                desc: "Engage in meaningful discussions with people who share your interests and values.",
                gradient: "from-chart-2/10 to-chart-4/10",
                iconColor: "text-chart-2",
              },
              {
                icon: Users,
                title: "Community First",
                desc: "Build genuine connections. Follow, interact, and grow your network organically.",
                gradient: "from-chart-3/10 to-info/10",
                iconColor: "text-chart-3",
              },
              {
                icon: Heart,
                title: "Your Content, Your Voice",
                desc: "No algorithms hiding your posts. Your followers see what you share.",
                gradient: "from-chart-4/10 to-primary/10",
                iconColor: "text-chart-4",
              },
              {
                icon: Sparkles,
                title: "Clean & Modern",
                desc: "A beautiful interface designed for focus. No clutter, no distractions.",
                gradient: "from-chart-5/10 to-success/10",
                iconColor: "text-chart-5",
              },
              {
                icon: Zap,
                title: "Lightning Fast",
                desc: "Real-time updates. Posts, likes, and comments appear instantly.",
                gradient: "from-warning/10 to-chart-2/10",
                iconColor: "text-warning",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group relative rounded-2xl border bg-card p-6 transition-all hover:shadow-lg hover:border-primary/20 hover:-translate-y-0.5"
              >
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity`}
                />
                <div className="relative">
                  <div
                    className={`inline-flex size-11 items-center justify-center rounded-xl bg-muted mb-4 ${feature.iconColor}`}
                  >
                    <feature.icon className="size-5" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-28 border-t">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
              Ready to speak{" "}
              <span className="bg-gradient-to-r from-primary to-chart-4 bg-clip-text text-transparent">
                freely?
              </span>
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
              Join a growing community of people who value open dialogue and
              authentic connection. It's free, it's fast, it's yours.
            </p>
            {!isAuthenticated && !isLoading && (
              <Button
                size="lg"
                className="text-base h-12 px-8 rounded-full bg-gradient-to-r from-primary to-chart-1 hover:opacity-90 shadow-lg shadow-primary/25"
                asChild
              >
                <Link to="/signup">
                  Create Your Account
                  <ArrowRight className="size-4 ml-1" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="size-7 rounded-lg bg-gradient-to-br from-primary to-chart-4 flex items-center justify-center">
                <span className="text-white font-black text-xs">O</span>
              </div>
              <span className="font-bold">OpenVoice</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} OpenVoice. The social network where every voice matters.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
