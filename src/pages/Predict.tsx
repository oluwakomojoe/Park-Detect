import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PredictionForm from "@/components/PredictionForm";

const Predict = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-16">
        <div className="section-container">
          {/* Page header */}
          <div className="mb-10">
            <h1 className="font-display text-3xl font-bold text-foreground mb-2">
              Parkinson's Disease Detection
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Enter the 22 biomedical voice measurements below. These features are typically extracted
              from sustained phonation recordings using acoustic analysis software such as Praat.
            </p>
          </div>

          <PredictionForm />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Predict;
