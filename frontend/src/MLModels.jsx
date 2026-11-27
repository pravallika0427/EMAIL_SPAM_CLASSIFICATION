import "./MLModels.css";

function MLModels() {
  const metrics = [
    { label: "Overall accuracy", value: "98.40%", note: "1,168 correct predictions", tone: "blue" },
    { label: "Spam precision", value: "98.87%", note: "Spam alerts are highly precise", tone: "purple" },
    { label: "Spam recall", value: "95.88%", note: "Spam emails identified", tone: "rose" },
    { label: "Ham recall", value: "99.51%", note: "Legitimate emails identified", tone: "green" },
  ];

  const pipeline = [
    { number: "01", title: "Email input", text: "Message received" },
    { number: "02", title: "Preprocessing", text: "Text cleaned and normalized" },
    { number: "03", title: "TF-IDF", text: "Word + character features" },
    { number: "04", title: "Linear SVM", text: "Spam or Ham prediction" },
  ];

  return (
    <main className="models-clean-page">
      <header className="models-clean-header">
        <div>
          <span className="models-clean-kicker">SPAMGUARD AI / MODEL CENTER</span>
          <h1>Model performance</h1>
          <p>A clear overview of the machine learning engine behind your email protection.</p>
        </div>
        <span className="models-clean-status"><i /> Model active</span>
      </header>

      <section className="models-hero-card">
        <div className="models-hero-glow" />
        <div className="models-hero-content">
          <span className="models-clean-kicker">PRIMARY CLASSIFIER</span>
          <div className="models-hero-title-row">
            <div>
              <h2>Linear Support Vector Machine</h2>
              <p>Supervised binary classification · LinearSVC</p>
            </div>
            <span className="models-brain-icon">✳</span>
          </div>
          <div className="models-tags">
            <span>Word TF-IDF</span>
            <span>Character TF-IDF</span>
            <span>Spam / Ham</span>
          </div>
          <div className="models-accuracy-row">
            <div>
              <span className="models-small-label">TEST SET ACCURACY</span>
              <strong>98.40%</strong>
              <p>Evaluated on 1,187 unseen emails</p>
            </div>
            <div className="models-correct-count">
              <strong>1,168</strong>
              <span>Correct predictions</span>
            </div>
          </div>
        </div>
      </section>

      <section className="models-metrics-section">
        <div className="models-section-heading">
          <div>
            <h2>Key evaluation metrics</h2>
            <p>Performance measured on the held-out test dataset.</p>
          </div>
        </div>
        <div className="models-metric-grid">
          {metrics.map((metric) => (
            <article className={`models-metric-card metric-${metric.tone}`} key={metric.label}>
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
              <small>{metric.note}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="models-pipeline-section">
        <div className="models-section-heading">
          <div>
            <h2>How the model works</h2>
            <p>Four stages from submitted email to final classification.</p>
          </div>
        </div>
        <div className="models-pipeline">
          {pipeline.map((step, index) => (
            <div className="models-pipeline-step" key={step.number}>
              <span className="models-step-number">{step.number}</span>
              <div>
                <strong>{step.title}</strong>
                <small>{step.text}</small>
              </div>
              {index < pipeline.length - 1 && <span className="models-step-arrow">→</span>}
            </div>
          ))}
        </div>
      </section>

      <details className="models-details">
        <summary>
          <span>
            <strong>Technical details &amp; evaluation</strong>
            <small>Confusion matrix, dataset and training configuration</small>
          </span>
          <span className="models-details-toggle">＋</span>
        </summary>

        <div className="models-details-content">
          <div className="models-detail-block">
            <h3>Confusion matrix</h3>
            <p>Actual labels compared with the model predictions.</p>
            <div className="models-matrix-wrap">
              <table className="models-matrix">
                <thead><tr><th>Actual / Predicted</th><th>HAM</th><th>SPAM</th></tr></thead>
                <tbody>
                  <tr><th>HAM</th><td className="matrix-good">819</td><td className="matrix-miss">4</td></tr>
                  <tr><th>SPAM</th><td className="matrix-miss">15</td><td className="matrix-good">349</td></tr>
                </tbody>
              </table>
            </div>
            <div className="models-matrix-note">
              <span><i className="matrix-dot good-dot" /> 1,168 correct</span>
              <span><i className="matrix-dot miss-dot" /> 19 incorrect</span>
              <span>1,187 test emails</span>
            </div>
          </div>

          <div className="models-detail-block">
            <h3>Dataset &amp; training</h3>
            <div className="models-dataset-stats">
              <div><strong>5,949</strong><span>Total emails</span></div>
              <div><strong>4,130</strong><span>HAM emails</span></div>
              <div><strong>1,819</strong><span>SPAM emails</span></div>
            </div>
            <div className="models-config-grid">
              <div><span>Training / testing</span><strong>80% / 20%</strong></div>
              <div><span>Training samples</span><strong>4,762</strong></div>
              <div><span>Testing samples</span><strong>1,187</strong></div>
              <div><span>Feature extraction</span><strong>Word + Character TF-IDF</strong></div>
              <div><span>Classifier</span><strong>LinearSVC</strong></div>
              <div><span>Learning type</span><strong>Supervised</strong></div>
            </div>
          </div>

          <div className="models-detail-block">
            <h3>Training workflow</h3>
            <ol className="models-training-list">
              <li>Prepare and clean the email dataset.</li>
              <li>Convert text into word-level and character-level TF-IDF features.</li>
              <li>Train the Linear Support Vector Machine classifier.</li>
              <li>Evaluate predictions using unseen test data.</li>
              <li>Save the trained model and vectorizers using Pickle.</li>
            </ol>
          </div>
        </div>
      </details>

      <footer className="models-clean-footer">
        <span>SPAMGUARD AI</span>
        <span>Machine learning powered email protection</span>
      </footer>
    </main>
  );
}

export default MLModels;
