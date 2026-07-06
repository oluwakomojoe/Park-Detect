import Header from "@/components/Header";
import Footer from "@/components/Footer";

const Methodology = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-16">
        <div className="section-container max-w-4xl">
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">
            Methodology
          </h1>
          <p className="text-muted-foreground mb-10 max-w-2xl">
            A detailed overview of the machine learning pipeline, dataset characteristics,
            and algorithms employed in this Parkinson's Disease detection system.
          </p>

          <div className="space-y-8">
            {/* Dataset */}
            <section className="glass-panel p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-3">
                Dataset
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                The Oxford Parkinson's Disease Detection Dataset, sourced from the UCI Machine Learning Repository
                and Kaggle, contains 195 biomedical voice measurements from 31 individuals, 23 of whom are diagnosed
                with Parkinson's Disease. Each record includes 22 acoustic features extracted from sustained phonation
                recordings.
              </p>
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-secondary/50">
                      <th className="px-4 py-2.5 text-left text-xs font-semibold text-foreground">Property</th>
                      <th className="px-4 py-2.5 text-left text-xs font-semibold text-foreground">Value</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    {[
                      ["Total Instances", "195"],
                      ["Total Features", "22 (after excluding name and status)"],
                      ["PD-Positive Instances", "147 (75.4%)"],
                      ["Healthy Instances", "48 (24.6%)"],
                      ["Train/Test Split", "70% / 30%"],
                      ["Feature Types", "All continuous (float64)"],
                    ].map(([prop, val]) => (
                      <tr key={prop} className="border-t border-border/50">
                        <td className="px-4 py-2.5 font-medium text-foreground text-xs">{prop}</td>
                        <td className="px-4 py-2.5 text-xs">{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Preprocessing */}
            <section className="glass-panel p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-3">
                Data Preprocessing
              </h2>
              <ol className="space-y-3 text-sm text-muted-foreground">
                {[
                  "The 'name' column (patient identifier) and 'status' column (target variable) are separated from the feature matrix.",
                  "Features are split into training (70%) and testing (30%) subsets using stratified random sampling with a fixed random state for reproducibility.",
                  "A StandardScaler is fitted on the training data to normalize features to zero mean and unit variance, then applied to both training and testing sets.",
                  "No missing values were present in the dataset. No feature engineering beyond the original 22 acoustic measures was performed.",
                ].map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Algorithms */}
            <section className="glass-panel p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-4">
                Machine Learning Algorithms
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  {
                    name: "K-Nearest Neighbors (KNN)",
                    accuracy: "91.53%",
                    desc: "Classifies new instances based on the majority vote of the k=5 nearest training samples in feature space, using Euclidean distance as the similarity metric.",
                  },
                  {
                    name: "Decision Tree",
                    accuracy: "91.53%",
                    desc: "Constructs a tree-like model of decisions by recursively partitioning the feature space based on information gain, creating interpretable classification rules.",
                  },
                  {
                    name: "Logistic Regression",
                    accuracy: "91.53%",
                    desc: "Models the probability of PD-positive status as a logistic function of the weighted feature vector, providing probabilistic classification with a decision threshold.",
                  },
                  {
                    name: "Support Vector Machine (SVM)",
                    accuracy: "84.75%",
                    desc: "Identifies the optimal hyperplane that maximally separates PD-positive from healthy classes in high-dimensional feature space. Uses a radial basis function (RBF) kernel for nonlinear classification.",
                  },
                ].map((algo) => (
                  <div key={algo.name} className="rounded-lg border border-border p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-sm font-semibold text-foreground">{algo.name}</h3>
                      <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                        {algo.accuracy}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{algo.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Evaluation */}
            <section className="glass-panel p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-3">
                Evaluation Metrics
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Models were evaluated using standard classification metrics computed on the held-out test set.
                The confusion matrix, precision, recall, and F1-score were computed for each algorithm
                to assess both overall accuracy and per-class performance.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { metric: "Accuracy", desc: "Proportion of correctly classified instances out of total test samples." },
                  { metric: "Precision", desc: "Proportion of true positive predictions among all positive predictions (positive predictive value)." },
                  { metric: "Recall (Sensitivity)", desc: "Proportion of actual positives correctly identified by the model (true positive rate)." },
                  { metric: "F1-Score", desc: "Harmonic mean of precision and recall, providing a balanced measure of classification performance." },
                ].map((m) => (
                  <div key={m.metric} className="rounded-lg bg-secondary/50 p-3">
                    <h4 className="text-xs font-semibold text-foreground mb-1">{m.metric}</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">{m.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Implementation Note */}
            <section className="glass-panel p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-3">
                Web Implementation
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                This web application implements a statistical threshold-based classifier derived from the
                feature distributions of the Oxford Parkinson's Dataset. The classifier approximates the
                SVM decision boundary by computing a weighted score across all 22 features, comparing each
                normalized input against empirically-derived thresholds.
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                The original research trained models using scikit-learn in Python, with the best-performing
                model (SVM) serialized as a pickle file for deployment via a FastAPI server. The web frontend
                communicates prediction results and can be connected to the production API endpoint for
                full model inference.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Methodology;
