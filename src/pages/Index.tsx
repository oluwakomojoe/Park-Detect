import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden gradient-surface">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--foreground)) 1px, transparent 0)`,
          backgroundSize: '32px 32px',
        }} />

        <div className="section-container relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse-slow" />
              <span className="text-xs font-medium text-primary tracking-wide">
                Machine Learning-Powered Detection
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-[1.1] tracking-tight mb-6 text-balance">
              Early Detection of Parkinson's Disease Through Voice Analysis
            </h1>

            <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mb-10">
              Leveraging Support Vector Machines, K-Nearest Neighbors, Decision Trees, and Logistic Regression
              to analyze 22 biomedical voice measurements for non-invasive Parkinson's Disease screening.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/predict"
                className="bg-primary rounded-lg px-7 py-3.5 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/20"
              >
                Start Detection Analysis
              </Link>
              <Link
                to="/upload"
                className="rounded-lg border border-primary/30 bg-primary/5 px-7 py-3.5 text-sm font-semibold text-primary transition-all hover:bg-primary/10"
              >
                Upload Your Dataset
              </Link>
              <Link
                to="/methodology"
                className="rounded-lg border border-border bg-card px-7 py-3.5 text-sm font-semibold text-foreground transition-all hover:bg-secondary hover:shadow-md"
              >
                View Methodology
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-card">
        <div className="section-container py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "22", label: "Voice Features Analyzed" },
              { value: "4", label: "ML Algorithms Compared" },
              { value: "91.5%", label: "Detection Accuracy" },
              { value: "195", label: "Dataset Instances" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-display text-3xl font-bold text-primary mb-1">
                  {stat.value}
                </div>
                <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="section-container">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl font-bold text-foreground mb-3">
              How It Works
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              The detection pipeline processes vocal biomarkers through trained classification models
              to identify patterns associated with Parkinson's Disease.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Voice Feature Input",
                description: "Enter 22 biomedical voice measurements including frequency, jitter, shimmer, and nonlinear complexity measures extracted from sustained phonation recordings.",
              },
              {
                step: "02",
                title: "Feature Normalization",
                description: "Input features are normalized using a standard scaler trained on the Oxford Parkinson's Dataset to ensure consistent model performance across varying input ranges.",
              },
              {
                step: "03",
                title: "Classification Output",
                description: "The model evaluates the normalized features against learned decision boundaries to classify the voice sample as healthy or indicative of Parkinson's Disease.",
              },
            ].map((item) => (
              <div key={item.step} className="glass-panel p-6 group hover:shadow-lg transition-shadow duration-300">
                <div className="font-display text-4xl font-bold text-primary/15 mb-4">
                  {item.step}
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature categories */}
      <section className="py-20 bg-surface-sunken">
        <div className="section-container">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl font-bold text-foreground mb-3">
              Voice Feature Categories
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              The dataset comprises measurements across four distinct acoustic domains,
              each capturing different aspects of vocal deterioration.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {[
              {
                title: "Frequency Measures",
                count: 3,
                features: "MDVP:Fo, MDVP:Fhi, MDVP:Flo",
                description: "Fundamental frequency statistics of the voice signal, measuring average, maximum, and minimum pitch in Hertz.",
              },
              {
                title: "Jitter Measures",
                count: 5,
                features: "Jitter(%), Jitter(Abs), RAP, PPQ, DDP",
                description: "Cycle-to-cycle variations in fundamental frequency, capturing vocal instability and irregularity in pitch.",
              },
              {
                title: "Shimmer Measures",
                count: 6,
                features: "Shimmer, Shimmer(dB), APQ3, APQ5, APQ, DDA",
                description: "Amplitude perturbation measures reflecting variations in voice intensity between consecutive cycles.",
              },
              {
                title: "Nonlinear & Harmonic",
                count: 8,
                features: "NHR, HNR, RPDE, DFA, Spread1, Spread2, D2, PPE",
                description: "Complex dynamical measures including entropy, fractal scaling, and correlation dimension of the voice signal.",
              },
            ].map((cat) => (
              <div key={cat.title} className="glass-panel p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {cat.title}
                  </h3>
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {cat.count} features
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                  {cat.description}
                </p>
                <p className="text-xs text-muted-foreground/70 font-mono">
                  {cat.features}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="section-container">
          <div className="bg-primary rounded-2xl px-8 py-14 text-center">
            <h2 className="font-display text-3xl font-bold text-primary-foreground mb-4">
              Ready to Analyze Voice Features?
            </h2>
            <p className="text-primary-foreground/80 max-w-lg mx-auto mb-8">
              Input biomedical voice measurements to receive an instant assessment
              using our trained classification model.
            </p>
            <Link
              to="/predict"
              className="inline-block rounded-lg bg-card px-8 py-3.5 text-sm font-semibold text-foreground transition-all hover:shadow-xl"
            >
              Begin Analysis
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
