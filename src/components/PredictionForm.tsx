import { useState, useMemo } from "react";
import { predictParkinson, getFeatureInfo, SAMPLE_HEALTHY, SAMPLE_PD, type PredictionInput, type PredictionResult } from "@/lib/parkinson-model";
import PredictionResultPanel from "./PredictionResultPanel";

const PredictionForm = () => {
  const featureInfo = useMemo(() => getFeatureInfo(), []);
  const groups = useMemo(() => {
    const g: Record<string, typeof featureInfo> = {};
    featureInfo.forEach((f) => {
      if (!g[f.group]) g[f.group] = [];
      g[f.group].push(f);
    });
    return g;
  }, [featureInfo]);

  const emptyForm = (): Record<string, string> => {
    const form: Record<string, string> = {};
    featureInfo.forEach((f) => (form[f.key] = ""));
    return form;
  };

  const [formValues, setFormValues] = useState<Record<string, string>>(emptyForm());
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (key: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const loadSample = (sample: PredictionInput) => {
    const newValues: Record<string, string> = {};
    featureInfo.forEach((f) => {
      newValues[f.key] = String(sample[f.key]);
    });
    setFormValues(newValues);
    setResult(null);
    setErrors({});
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    featureInfo.forEach((f) => {
      const val = formValues[f.key]?.trim();
      if (!val) {
        newErrors[f.key] = "Required";
      } else if (isNaN(Number(val))) {
        newErrors[f.key] = "Must be a number";
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const input: PredictionInput = {} as PredictionInput;
    featureInfo.forEach((f) => {
      (input as any)[f.key] = Number(formValues[f.key]);
    });

    const prediction = predictParkinson(input);
    setResult(prediction);
  };

  const handleClear = () => {
    setFormValues(emptyForm());
    setResult(null);
    setErrors({});
  };

  const groupDescriptions: Record<string, string> = {
    Frequency: "Vocal fundamental frequency measurements capturing the pitch characteristics of voice recordings.",
    Jitter: "Measures of variation in fundamental frequency, indicating vocal instability.",
    Shimmer: "Measures of variation in amplitude, capturing voice intensity fluctuations.",
    Harmonics: "Ratios measuring the relative presence of noise versus harmonic components in voice.",
    Nonlinear: "Nonlinear dynamical complexity measures of the voice signal.",
  };

  return (
    <div className="space-y-8">
      {/* Sample data buttons */}
      <div className="glass-panel p-5">
        <h3 className="font-display text-base font-semibold text-foreground mb-2">
          Sample Data
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Load pre-filled values from the Oxford Parkinson's Dataset to test the detection model.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => loadSample(SAMPLE_PD)}
            className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            Load PD-Positive Sample
          </button>
          <button
            type="button"
            onClick={() => loadSample(SAMPLE_HEALTHY)}
            className="rounded-lg border border-success/30 bg-success/5 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/10"
          >
            Load Healthy Sample
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {Object.entries(groups).map(([groupName, fields]) => (
          <div key={groupName} className="glass-panel overflow-hidden">
            <div className="border-b border-border/50 bg-secondary/30 px-5 py-4">
              <h3 className="font-display text-base font-semibold text-foreground">
                {groupName} Measures
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                {groupDescriptions[groupName]}
              </p>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {fields.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-medium text-foreground mb-1.5">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={formValues[field.key]}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className={`input-clinical ${
                      errors[field.key] ? "border-destructive ring-1 ring-destructive/30" : ""
                    }`}
                  />
                  {errors[field.key] && (
                    <p className="text-xs text-destructive mt-1">{errors[field.key]}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-border px-6 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary"
          >
            Reset
          </button>
          <button
            type="submit"
            className="bg-primary rounded-lg px-8 py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg"
          >
            Analyze Voice Features
          </button>
        </div>
      </form>

      {result && <PredictionResultPanel result={result} />}
    </div>
  );
};

export default PredictionForm;
