import Header from "@/components/Header";
import Footer from "@/components/Footer";

const About = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-16">
        <div className="section-container max-w-4xl">
          <h1 className="font-display text-3xl font-bold text-foreground mb-8">
            About Parkinson's Disease
          </h1>

          <div className="prose-section space-y-8">
            <section className="glass-panel p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-3">
                What is Parkinson's Disease?
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Parkinson's Disease (PD) is a progressive neurodegenerative condition that primarily affects
                elderly individuals, giving rise to a range of motor and non-motor symptoms. The movement disorder
                results from a gradual decrease in dopamine levels in the brain, where dopamine serves as a vital
                chemical neurotransmitter responsible for sending signals between the brain and the human body.
                The reduction of neurons responsible for dopamine production leads to impaired coordination
                between the brain and the body.
              </p>
            </section>

            <section className="glass-panel p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-3">
                Motor Symptoms
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  {
                    title: "Tremor",
                    desc: "Involuntary shaking motion typically observed at rest, often affecting the hands, arms, legs, jaw, or head in a regular pattern.",
                  },
                  {
                    title: "Bradykinesia",
                    desc: "Slowness of movement where individuals find it challenging to initiate movements, with motions becoming slow and deliberate.",
                  },
                  {
                    title: "Rigidity",
                    desc: "Increased muscle tone leading to stiffness or inflexibility, restricting the range and fluidity of movements.",
                  },
                  {
                    title: "Postural Instability",
                    desc: "Loss of balance and coordination, making it difficult to stand, walk, or maintain equilibrium.",
                  },
                ].map((symptom) => (
                  <div key={symptom.title} className="rounded-lg bg-secondary/50 p-4">
                    <h3 className="text-sm font-semibold text-foreground mb-1">{symptom.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{symptom.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass-panel p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-3">
                Non-Motor Symptoms
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Beyond movement disorders, PD patients frequently experience a range of non-motor symptoms
                including orthostatic hypotension, excessive sweating, fatigue, constipation, urinary disturbances,
                and weight loss. Speech abnormalities are observed in approximately 90% of patients, manifesting
                as hypokinetic dysarthria with reduced loudness, monotony, and imprecise articulation.
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                These acoustic and articulatory impairments form the basis of voice-based detection methods,
                as they can be quantified through biomedical voice measurements and analyzed by machine learning algorithms.
              </p>
            </section>

            <section className="glass-panel p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-3">
                Why Voice-Based Detection?
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Currently, there is no single conclusive blood or laboratory test to diagnose non-genetic cases
                of Parkinson's Disease. Diagnosis relies primarily on clinical evaluation, medical history,
                and neurological examination by experienced healthcare professionals.
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Voice-based detection offers a non-invasive, cost-effective alternative for early screening.
                Acoustic voice features including frequency, pitch, and phonation patterns are used to detect
                and monitor neurological disorders. By analyzing subtle changes in voice characteristics
                that may not be readily identifiable by human clinicians, machine learning models can assist
                in distinguishing PD from healthy controls at early stages.
              </p>
            </section>

            <section className="glass-panel p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-3">
                Causes and Risk Factors
              </h2>
              <ul className="space-y-3">
                {[
                  { factor: "Genetic Factors", desc: "Approximately 10% of PD cases are attributable to single gene mutations, with family history increasing likelihood." },
                  { factor: "Environmental Exposures", desc: "Pesticides, herbicides, industrial chemicals, and heavy metals such as manganese or lead may elevate risk." },
                  { factor: "Oxidative Stress", desc: "Imbalance between reactive oxygen species and antioxidant defenses contributes to neurodegeneration." },
                  { factor: "Alpha-Synuclein Aggregation", desc: "Abnormal protein aggregates (Lewy bodies) accumulate in brain cells, primarily composed of alpha-synuclein." },
                  { factor: "Aging", desc: "Risk increases with advancing age, with age-related cellular changes increasing susceptibility." },
                ].map((item) => (
                  <li key={item.factor} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                    <div>
                      <span className="text-sm font-semibold text-foreground">{item.factor}:</span>{" "}
                      <span className="text-sm text-muted-foreground">{item.desc}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default About;
