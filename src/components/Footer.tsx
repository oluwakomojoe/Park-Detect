const Footer = () => {
  return (
    <footer className="border-t border-border bg-surface-sunken">
      <div className="section-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary-foreground">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </div>
              <span className="font-display text-base font-bold text-foreground">ParkDetect</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Machine learning-powered Parkinson's Disease detection using acoustic voice signal analysis.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">Research Basis</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Oxford Parkinson's Disease Dataset</li>
              <li>SVM, KNN, Decision Tree, Logistic Regression</li>
              <li>22 Biomedical Voice Measurements</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">Disclaimer</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              This tool is intended for educational and research purposes only. It does not replace professional medical diagnosis. Always consult a qualified healthcare provider for medical advice.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border">
          <p className="text-xs text-muted-foreground text-center">
            Detection of Parkinson's Disease Using Machine Learning Algorithms
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
