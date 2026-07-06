import { useState, useCallback, useRef } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { predictParkinson, getFeatureInfo, type PredictionInput, type PredictionResult } from "@/lib/parkinson-model";

interface DatasetRow {
  index: number;
  name: string;
  input: PredictionInput;
  result: PredictionResult;
}

const EXPECTED_COLUMNS = [
  "MDVP:Fo(Hz)", "MDVP:Fhi(Hz)", "MDVP:Flo(Hz)",
  "MDVP:Jitter(%)", "MDVP:Jitter(Abs)", "MDVP:RAP", "MDVP:PPQ", "Jitter:DDP",
  "MDVP:Shimmer", "MDVP:Shimmer(dB)", "Shimmer:APQ3", "Shimmer:APQ5", "MDVP:APQ", "Shimmer:DDA",
  "NHR", "HNR",
  "RPDE", "DFA", "spread1", "spread2", "D2", "PPE",
];

const COLUMN_TO_KEY: Record<string, keyof PredictionInput> = {
  "MDVP:Fo(Hz)": "mdvpFo",
  "MDVP:Fhi(Hz)": "mdvpFhi",
  "MDVP:Flo(Hz)": "mdvpFlo",
  "MDVP:Jitter(%)": "mdvpJitter",
  "MDVP:Jitter(Abs)": "mdvpJitterAbs",
  "MDVP:RAP": "mdvpRAP",
  "MDVP:PPQ": "mdvpPPQ",
  "Jitter:DDP": "jitterDDP",
  "MDVP:Shimmer": "mdvpShimmer",
  "MDVP:Shimmer(dB)": "mdvpShimmerdB",
  "Shimmer:APQ3": "shimmerAPQ3",
  "Shimmer:APQ5": "shimmerAPQ5",
  "MDVP:APQ": "mdvpAPQ",
  "Shimmer:DDA": "shimmerDDA",
  "NHR": "nhr",
  "HNR": "hnr",
  "RPDE": "rpde",
  "DFA": "dfa",
  "spread1": "spread1",
  "spread2": "spread2",
  "D2": "d2",
  "PPE": "ppe",
};

function parseCSV(text: string): string[][] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  return lines.map((line) => {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          current += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          current += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          result.push(current.trim());
          current = "";
        } else {
          current += ch;
        }
      }
    }
    result.push(current.trim());
    return result;
  });
}

const Upload = () => {
  const [results, setResults] = useState<DatasetRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [summary, setSummary] = useState<{ total: number; pd: number; healthy: number; avgConfidence: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((file: File) => {
    setError(null);
    setResults([]);
    setSummary(null);

    if (!file.name.endsWith(".csv")) {
      setError("Please upload a CSV file. Supported format: .csv");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size exceeds 10 MB limit.");
      return;
    }

    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const rows = parseCSV(text);
        if (rows.length < 2) {
          setError("The CSV file appears to be empty or contains only headers.");
          return;
        }

        const headers = rows[0];

        // Map headers to feature keys
        const columnMap: { colIndex: number; key: keyof PredictionInput }[] = [];
        const missingColumns: string[] = [];

        for (const expectedCol of EXPECTED_COLUMNS) {
          const idx = headers.findIndex(
            (h) => h.replace(/\s+/g, "") === expectedCol.replace(/\s+/g, "")
          );
          if (idx === -1) {
            missingColumns.push(expectedCol);
          } else {
            const key = COLUMN_TO_KEY[expectedCol];
            if (key) columnMap.push({ colIndex: idx, key });
          }
        }

        if (missingColumns.length > 0) {
          setError(
            `Missing required columns: ${missingColumns.join(", ")}. Ensure your CSV contains all 22 voice feature columns.`
          );
          return;
        }

        // Find name column if present
        const nameIdx = headers.findIndex(
          (h) => h.toLowerCase() === "name" || h.toLowerCase() === "id" || h.toLowerCase() === "subject"
        );

        const dataRows = rows.slice(1);
        const processed: DatasetRow[] = [];
        const parseErrors: number[] = [];

        for (let i = 0; i < dataRows.length; i++) {
          const row = dataRows[i];
          const input: Partial<PredictionInput> = {};
          let hasError = false;

          for (const { colIndex, key } of columnMap) {
            const val = Number(row[colIndex]);
            if (isNaN(val)) {
              hasError = true;
              break;
            }
            (input as any)[key] = val;
          }

          if (hasError) {
            parseErrors.push(i + 2); // 1-indexed + header
            continue;
          }

          const result = predictParkinson(input as PredictionInput);
          processed.push({
            index: i + 1,
            name: nameIdx !== -1 ? row[nameIdx] || `Row ${i + 1}` : `Row ${i + 1}`,
            input: input as PredictionInput,
            result,
          });
        }

        if (processed.length === 0) {
          setError("No valid rows could be parsed from the file. Check that all feature values are numeric.");
          return;
        }

        setResults(processed);

        const pdCount = processed.filter((r) => r.result.prediction === 1).length;
        const healthyCount = processed.length - pdCount;
        const avgConf = processed.reduce((sum, r) => sum + r.result.confidence, 0) / processed.length;

        setSummary({
          total: processed.length,
          pd: pdCount,
          healthy: healthyCount,
          avgConfidence: Math.round(avgConf * 10) / 10,
        });

        if (parseErrors.length > 0) {
          setError(
            `${processed.length} rows processed successfully. ${parseErrors.length} row(s) skipped due to non-numeric values (rows: ${parseErrors.slice(0, 5).join(", ")}${parseErrors.length > 5 ? "..." : ""}).`
          );
        }
      } catch {
        setError("Failed to parse the CSV file. Please check the file format and try again.");
      }
    };

    reader.onerror = () => {
      setError("Failed to read the file. Please try again.");
    };

    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleClear = () => {
    setResults([]);
    setError(null);
    setFileName(null);
    setSummary(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-16">
        <div className="section-container">
          {/* Page header */}
          <div className="mb-10">
            <h1 className="font-display text-3xl font-bold text-foreground mb-2">
              Upload Dataset
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Upload a CSV file containing the 22 biomedical voice measurements to run batch predictions
              across multiple samples. The file should follow the Oxford Parkinson's Dataset column format.
            </p>
          </div>

          {/* Upload area */}
          <div className="space-y-6">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`glass-panel p-10 text-center transition-all duration-200 cursor-pointer ${
                isDragging ? "border-primary bg-primary/5 ring-2 ring-primary/20" : ""
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="flex flex-col items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </div>

                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">
                    {fileName ? fileName : "Drop your CSV file here, or click to browse"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    CSV format with 22 voice feature columns. Maximum file size: 10 MB.
                  </p>
                </div>
              </div>
            </div>

            {/* Expected format */}
            <div className="glass-panel p-5">
              <h3 className="font-display text-base font-semibold text-foreground mb-2">
                Expected CSV Format
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                Your CSV must contain headers matching the 22 biomedical voice features. An optional "name" column can be included for row identification.
              </p>
              <div className="overflow-x-auto rounded-lg border border-border">
                <pre className="px-4 py-3 text-xs text-muted-foreground font-mono whitespace-pre overflow-x-auto">
{`name,MDVP:Fo(Hz),MDVP:Fhi(Hz),MDVP:Flo(Hz),MDVP:Jitter(%),MDVP:Jitter(Abs),MDVP:RAP,MDVP:PPQ,Jitter:DDP,MDVP:Shimmer,MDVP:Shimmer(dB),Shimmer:APQ3,Shimmer:APQ5,MDVP:APQ,Shimmer:DDA,NHR,HNR,RPDE,DFA,spread1,spread2,D2,PPE
phon_R01_S01_1,119.992,157.302,74.997,0.00784,0.00007,0.00370,0.00554,0.01109,0.04374,0.426,0.02182,0.03130,0.02971,0.06545,0.02211,21.033,0.414783,0.815285,-4.813031,0.266482,2.301442,0.284654`}
                </pre>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className={`rounded-lg border px-5 py-4 text-sm ${
                results.length > 0
                  ? "border-accent/30 bg-accent/5 text-accent"
                  : "border-destructive/30 bg-destructive/5 text-destructive"
              }`}>
                {error}
              </div>
            )}

            {/* Summary */}
            {summary && (
              <div className="glass-panel p-6">
                <h3 className="font-display text-lg font-semibold text-foreground mb-4">
                  Batch Analysis Summary
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="rounded-lg bg-secondary/50 p-4 text-center">
                    <div className="font-display text-2xl font-bold text-foreground">{summary.total}</div>
                    <div className="text-xs text-muted-foreground mt-1">Total Samples</div>
                  </div>
                  <div className="rounded-lg bg-destructive/5 border border-destructive/20 p-4 text-center">
                    <div className="font-display text-2xl font-bold text-destructive">{summary.pd}</div>
                    <div className="text-xs text-muted-foreground mt-1">PD Detected</div>
                  </div>
                  <div className="rounded-lg bg-success/5 border border-success/20 p-4 text-center">
                    <div className="font-display text-2xl font-bold text-success">{summary.healthy}</div>
                    <div className="text-xs text-muted-foreground mt-1">Healthy</div>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-4 text-center">
                    <div className="font-display text-2xl font-bold text-primary">{summary.avgConfidence}%</div>
                    <div className="text-xs text-muted-foreground mt-1">Avg Confidence</div>
                  </div>
                </div>

                <div className="flex justify-end mt-4">
                  <button
                    type="button"
                    onClick={handleClear}
                    className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary"
                  >
                    Clear Results
                  </button>
                </div>
              </div>
            )}

            {/* Results table */}
            {results.length > 0 && (
              <div className="glass-panel overflow-hidden">
                <div className="border-b border-border/50 bg-secondary/30 px-5 py-4">
                  <h3 className="font-display text-base font-semibold text-foreground">
                    Individual Predictions ({results.length} samples)
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/50 bg-secondary/20">
                        <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">#</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Sample</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Prediction</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Confidence</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Top Contributing Factors</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((row) => (
                        <tr key={row.index} className="border-b border-border/30 hover:bg-secondary/10 transition-colors">
                          <td className="px-4 py-3 text-xs text-muted-foreground font-mono">{row.index}</td>
                          <td className="px-4 py-3 text-xs font-medium text-foreground">{row.name}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                row.result.prediction === 1
                                  ? "bg-destructive/10 text-destructive"
                                  : "bg-success/10 text-success"
                              }`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${
                                row.result.prediction === 1 ? "bg-destructive" : "bg-success"
                              }`} />
                              {row.result.prediction === 1 ? "PD Detected" : "Healthy"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-16 rounded-full bg-secondary overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    row.result.prediction === 1 ? "bg-destructive" : "bg-success"
                                  }`}
                                  style={{ width: `${row.result.confidence}%` }}
                                />
                              </div>
                              <span className="text-xs text-muted-foreground font-mono">{row.result.confidence}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground max-w-xs truncate">
                            {row.result.riskFactors.length > 0
                              ? row.result.riskFactors.slice(0, 3).join(", ")
                              : "--"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Disclaimer */}
            <div className="rounded-lg bg-secondary/50 px-5 py-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                <span className="font-semibold text-foreground">Note:</span> All predictions are processed entirely in your browser. No data is uploaded to any server. This tool is for research and educational purposes only and does not constitute medical diagnosis.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Upload;
