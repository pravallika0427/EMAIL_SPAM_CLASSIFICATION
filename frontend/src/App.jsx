import { useState, useEffect } from 'react';
import './App.css';
import Charts from './Charts';
import MLModels from './MLModels';

function App() {
  const [activePage, setActivePage] = useState('dashboard');

  const [profileName, setProfileName] = useState(
    () => localStorage.getItem('spamguardProfileName') || 'Pravalika'
  );
  const [profileRole, setProfileRole] = useState(
    () => localStorage.getItem('spamguardProfileRole') || 'Project Admin'
  );
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState(profileName);
  const [roleDraft, setRoleDraft] = useState(profileRole);

  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [selectedHistoryItem, setSelectedHistoryItem] = useState(null);
  const [urlInput, setUrlInput] = useState('');
  const [urlScanResults, setUrlScanResults] = useState([]);

  // Dashboard statistics
  const [stats, setStats] = useState(() => {
    const savedStats = localStorage.getItem('spamguardStats');

    return savedStats
      ? JSON.parse(savedStats)
      : { total: 0, spam: 0, ham: 0 };
  });

  // Email history
  const [history, setHistory] = useState(() => {
    const savedHistory = localStorage.getItem('spamguardHistory');

    return savedHistory
      ? JSON.parse(savedHistory)
      : [];
  });

  // Save statistics
  useEffect(() => {
    localStorage.setItem('spamguardStats', JSON.stringify(stats));
  }, [stats]);

  // Save history
  useEffect(() => {
    localStorage.setItem('spamguardHistory', JSON.stringify(history));
  }, [history]);

  // Navigation
  const navigateTo = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Rule-based indicators shown to users as explanations.
  // These are heuristic signals, not the internal reasoning of the Linear SVM.
  const getEmailSecurityAnalysis = (message, prediction) => {
    const text = String(message || '');
    const lower = text.toLowerCase();
    const findings = [];
    let score = 0;

    const checks = [
      { test: /\b(urgent|immediately|act now|limited time|expires today)\b/i, points: 18,
        title: 'Urgent or pressure-based language', detail: 'The message pressures the reader to act quickly.' },
      { test: /\b(password|verify your account|login details|credentials|one-time password|otp)\b/i, points: 24,
        title: 'Credential or account-verification wording', detail: 'The message mentions sensitive account information.' },
      { test: /\b(won|winner|prize|free gift|claim your reward|lottery)\b/i, points: 20,
        title: 'Prize or reward language', detail: 'Unexpected rewards can be used as bait in scam messages.' },
      { test: /\b(click here|click the link|open this link)\b/i, points: 12,
        title: 'Direct link instruction', detail: 'The message explicitly encourages clicking a link.' },
      { test: /\b(bank|credit card|payment|refund|wire transfer)\b/i, points: 14,
        title: 'Financial wording', detail: 'The message refers to payments or financial information.' },
      { test: /https?:\/\/|www\./i, points: 10,
        title: 'Contains a web link', detail: 'Links should be checked before opening.' },
      { test: /bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly/i, points: 18,
        title: 'URL shortener detected', detail: 'A shortened link hides its final destination.' },
      { test: /[A-Z]{4,}/, points: 5,
        title: 'Unusual capitalization', detail: 'Excessive capital letters may be used to attract attention.' },
    ];

    checks.forEach((item) => {
      if (item.test.test(text)) {
        score += item.points;
        findings.push({ title: item.title, detail: item.detail, points: item.points });
      }
    });

    if (prediction?.toLowerCase() === 'spam') {
      score += 15;
    }
    score = Math.min(100, score);

    if (findings.length === 0) {
      findings.push({
        title: 'No common warning patterns found',
        detail: 'The simple rule checks did not identify the listed warning patterns. This does not guarantee the email is safe.',
        points: 0,
      });
    }

    return {
      score,
      level: score >= 60 ? 'High' : score >= 30 ? 'Moderate' : 'Low',
      findings,
    };
  };

  const scanSingleUrl = (rawUrl) => {
    let candidate = rawUrl.trim();
    if (!candidate) return null;
    if (!/^https?:\/\//i.test(candidate)) candidate = `https://${candidate}`;

    try {
      const parsed = new URL(candidate);
      const host = parsed.hostname.toLowerCase();
      const reasons = [];
      let score = 0;

      if (parsed.protocol !== 'https:') {
        score += 15;
        reasons.push('The URL does not use HTTPS.');
      }
      if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) {
        score += 25;
        reasons.push('The link uses an IP address instead of a normal domain name.');
      }
      if (host.startsWith('xn--') || host.includes('.xn--')) {
        score += 20;
        reasons.push('The domain contains an internationalized/punycode label.');
      }
      if (host.split('.').length >= 5) {
        score += 10;
        reasons.push('The domain contains an unusually large number of subdomains.');
      }
      if (host.includes('@') || parsed.username || parsed.password) {
        score += 25;
        reasons.push('The URL contains user-information syntax that can disguise its destination.');
      }
      if (/(login|verify|secure|account|update|password|bank|wallet)/i.test(parsed.pathname + parsed.search)) {
        score += 12;
        reasons.push('The URL path or query contains sensitive-account keywords.');
      }
      if (/(bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly|ow\.ly|rb\.gy)$/i.test(host)) {
        score += 20;
        reasons.push('The domain is a known URL-shortening service.');
      }
      if (host.length > 45) {
        score += 8;
        reasons.push('The hostname is unusually long.');
      }
      score = Math.min(100, score);

      if (reasons.length === 0) {
        reasons.push('No listed suspicious URL patterns were found by the basic checks.');
      }

      return {
        input: rawUrl,
        normalized: parsed.href,
        host,
        score,
        level: score >= 50 ? 'High' : score >= 25 ? 'Moderate' : 'Low',
        reasons,
        valid: true,
      };
    } catch {
      return {
        input: rawUrl,
        normalized: rawUrl,
        host: '',
        score: 100,
        level: 'Invalid',
        reasons: ['This does not appear to be a valid URL. Check the spelling and try again.'],
        valid: false,
      };
    }
  };

  const scanUrlsFromEmail = () => {
    const matches = urlInput.match(/(?:https?:\/\/|www\.)[^\s<>"']+|(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?:\/[^\s<>"']*)?/g) || [];
    const unique = [...new Set(matches.map((value) => value.replace(/[),.!?;]+$/, '')))];
    if (unique.length === 0) {
      setUrlScanResults([]);
      alert('No URL found. Paste a URL or an email containing a URL.');
      return;
    }
    setUrlScanResults(unique.map(scanSingleUrl).filter(Boolean));
  };

  // Email detection
  const analyzeEmail = async () => {
    if (!email.trim()) {
      alert('Please enter an email message');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('http://127.0.0.1:5000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Prediction failed');
      }

      const prediction = data.prediction.toLowerCase();

      // Update statistics
      setStats((previousStats) => ({
        total: previousStats.total + 1,
        spam: previousStats.spam + (prediction === 'spam' ? 1 : 0),
        ham: previousStats.ham + (prediction === 'ham' ? 1 : 0),
      }));

      // Add email to history
      const historyEntry = {
        id: Date.now(),
        email: email.trim(),
        prediction: data.prediction,
        date: new Date().toLocaleString(),
      };

      setHistory((previousHistory) => [
        historyEntry,
        ...previousHistory,
      ]);

      setResult(data);

    } catch (error) {
      setResult({
        error: error.message || 'Unable to connect to Flask server',
      });

    } finally {
      setLoading(false);
    }
  };

  // Search and filter
  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.email
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesFilter =
      filterType === 'All' ||
      item.prediction.toLowerCase() === filterType.toLowerCase();

    return matchesSearch && matchesFilter;
  });


  // Copy an email message from history
  const copyHistoryEmail = async (message) => {
    try {
      await navigator.clipboard.writeText(message);
      alert('Email message copied to clipboard!');
    } catch (error) {
      alert('Unable to copy. Please select and copy the message manually.');
    }
  };

  // Delete individual email and update statistics
  const deleteEmail = (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this email?'
    );

    if (!confirmDelete) return;

    const emailToDelete = history.find((item) => item.id === id);

    if (!emailToDelete) return;

    const prediction = emailToDelete.prediction.toLowerCase();

    // Remove email from history
    setHistory((previousHistory) =>
      previousHistory.filter((item) => item.id !== id)
    );

    // Update statistics
    setStats((previousStats) => ({
      total: Math.max(0, previousStats.total - 1),

      spam: Math.max(
        0,
        previousStats.spam - (prediction === 'spam' ? 1 : 0)
      ),

      ham: Math.max(
        0,
        previousStats.ham - (prediction === 'ham' ? 1 : 0)
      ),
    }));
  };

  // Clear all history and reset statistics
  const clearHistory = () => {
    const confirmClear = window.confirm(
      'Are you sure you want to clear all email history?'
    );

    if (confirmClear) {
      setHistory([]);

      setStats({
        total: 0,
        spam: 0,
        ham: 0,
      });

      setSearchTerm('');
      setFilterType('All');
      setResult(null);
    }
  };

  // Export email history as CSV
  const exportHistory = () => {
    if (history.length === 0) {
      alert('No email history available to export.');
      return;
    }

    const headers = [
      'S.No',
      'Email Message',
      'Prediction',
      'Date & Time',
    ];

    const rows = history.map((item, index) => [
      index + 1,
      item.email,
      item.prediction,
      item.date,
    ]);

    // Escape special CSV characters
    const escapeCSV = (value) => {
      return `"${String(value ?? '').replace(/"/g, '""')}"`;
    };

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map((row) =>
        row.map(escapeCSV).join(',')
      ),
    ].join('\r\n');

    // Create downloadable CSV file
    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'SpamGuard_Email_History.csv';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const saveProfile = (event) => {
    event.preventDefault();
    const nextName = nameDraft.trim();
    const nextRole = roleDraft.trim();
    if (!nextName || !nextRole) {
      alert('Please enter both a display name and a role.');
      return;
    }
    setProfileName(nextName);
    setProfileRole(nextRole);
    localStorage.setItem('spamguardProfileName', nextName);
    localStorage.setItem('spamguardProfileRole', nextRole);
    setProfileEditorOpen(false);
  };

  // Sidebar
  const Sidebar = () => (
    <aside className="sidebar">

      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">🛡️</div>
        <div className="sidebar-brand-copy">
          <h2>SpamGuard AI</h2>
          <span>EMAIL SECURITY PLATFORM</span>
        </div>
      </div>

      <div className="sidebar-section-label">WORKSPACE</div>
      <nav>

        <button
          className={activePage === 'dashboard' ? 'active' : ''}
          onClick={() => navigateTo('dashboard')}
        >
          📊 Dashboard
        </button>

        <button
          className={activePage === 'detection' ? 'active' : ''}
          onClick={() => navigateTo('detection')}
        >
          📧 Email Detection
        </button>

        <button
          className={activePage === 'models' ? 'active' : ''}
          onClick={() => navigateTo('models')}
        >
          🤖 ML Models
        </button>

        <button
          className={activePage === 'analytics' ? 'active' : ''}
          onClick={() => navigateTo('analytics')}
        >
          📈 Analytics
        </button>

        <button
          className={activePage === 'history' ? 'active' : ''}
          onClick={() => navigateTo('history')}
        >
          📋 History
        </button>

        <button
          className={activePage === 'urlscanner' ? 'active' : ''}
          onClick={() => navigateTo('urlscanner')}
        >
          🔗 URL Threat Scanner
        </button>

      </nav>


      <div className="sidebar-status">
        <span className="sidebar-status-indicator"></span>
        <span>Detection system active</span>
        <span className="sidebar-status-label">LIVE</span>
      </div>

      <button
        type="button"
        className="sidebar-profile"
        onClick={() => {
          setNameDraft(profileName);
          setRoleDraft(profileRole);
          setProfileEditorOpen(true);
        }}
        title="Edit profile"
      >
        <div className="profile-avatar">
          {profileName.trim().charAt(0).toUpperCase()}
        </div>
        <div className="profile-details">
          <strong>{profileName}</strong>
          <span>{profileRole}</span>
        </div>
        <span className="profile-edit-indicator" aria-hidden="true">✎</span>
      </button>

    </aside>
  );

  // Dashboard Page - simplified, clean overview
  const DashboardPage = () => {
    const latestActivity = history.slice(0, 4);

    return (
      <section className="professional-dashboard clean-dashboard">
        <header className="clean-dashboard-hero">
          <div>
            <span className="clean-dashboard-eyebrow">SPAMGUARD AI / OVERVIEW</span>
            <h1>Welcome back, {profileName}.</h1>
            <p>Your email security workspace at a glance.</p>
          </div>
          <span className="clean-system-status">
            <span className="dashboard-live-dot" />
            System active
          </span>
        </header>

        <section className="clean-dashboard-actions">
          <div>
            <h2>What would you like to do?</h2>
            <p>Choose a security task to get started.</p>
          </div>
          <div className="clean-action-buttons">
            <button className="clean-action-primary" onClick={() => navigateTo('detection')}>
              <span>✉</span> Analyze an email
            </button>
            <button onClick={() => navigateTo('urlscanner')}>
              <span>↗</span> Scan a URL
            </button>
          </div>
        </section>

        <section className="clean-dashboard-stats">
          <div className="clean-section-heading">
            <h2>Your activity</h2>
            <span>Updated as you analyze emails</span>
          </div>
          <div className="clean-stat-grid">
            <article className="clean-stat-card">
              <span className="clean-stat-label">Emails analyzed</span>
              <strong>{stats.total.toLocaleString()}</strong>
              <span className="clean-stat-note">Total messages checked</span>
            </article>
            <article className="clean-stat-card clean-stat-spam">
              <span className="clean-stat-label">Spam detected</span>
              <strong>{stats.spam.toLocaleString()}</strong>
              <span className="clean-stat-note">Potentially unwanted emails</span>
            </article>
            <article className="clean-stat-card clean-stat-ham">
              <span className="clean-stat-label">Legitimate emails</span>
              <strong>{stats.ham.toLocaleString()}</strong>
              <span className="clean-stat-note">Messages classified as ham</span>
            </article>
          </div>
        </section>

        <section className="clean-recent-section">
          <div className="clean-section-heading">
            <div>
              <h2>Recent scans</h2>
              <p>Your latest email classification results.</p>
            </div>
            <button className="clean-view-all" onClick={() => navigateTo('history')}>
              View history <span>→</span>
            </button>
          </div>

          {latestActivity.length === 0 ? (
            <div className="clean-empty-state">
              <div className="clean-empty-icon">✉</div>
              <h3>No emails analyzed yet</h3>
              <p>Analyze your first email to see its result here.</p>
              <button onClick={() => navigateTo('detection')}>Analyze an email →</button>
            </div>
          ) : (
            <div className="clean-recent-list">
              {latestActivity.map((item) => {
                const isSpam = item.prediction.toLowerCase() === 'spam';
                return (
                  <div
                    className="clean-recent-row"
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    title="View email details"
                    onClick={() => setSelectedHistoryItem(item)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setSelectedHistoryItem(item);
                      }
                    }}
                  >
                    <span className={`clean-result-indicator ${isSpam ? 'clean-indicator-spam' : 'clean-indicator-ham'}`}>
                      {isSpam ? '!' : '✓'}
                    </span>
                    <div className="clean-recent-message">
                      <strong>{item.email}</strong>
                      <span>{item.date}</span>
                    </div>
                    <span className={`clean-result-badge ${isSpam ? 'clean-badge-spam' : 'clean-badge-ham'}`}>
                      {isSpam ? 'Spam' : 'Legitimate'}
                    </span>
                    <span className="clean-row-chevron">›</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <footer className="clean-dashboard-footer">
          <span>Powered by SpamGuard AI</span>
          <button onClick={() => navigateTo('models')}>View detection model details →</button>
        </footer>
      </section>
    );
  };

  // Email Detection Page
  const DetectionPage = () => {
    const isSpam = result?.prediction?.toLowerCase() === 'spam';

    return (
      <section className="detection-page page-section">
        <div className="detection-page-header">
          <div>
            <span className="detection-eyebrow">EMAIL SECURITY SCANNER</span>
            <h1>Email Detection</h1>
            <p>Analyze an email message to identify potential spam and suspicious content.</p>
          </div>
          <div className="detection-model-status">
            <span className="status-dot" />
            Linear SVM Active
          </div>
        </div>

        <div className="detection-workspace">
          <div className="detection-input-card">
            <div className="detection-card-heading">
              <div className="detection-heading-icon">✉</div>
              <div>
                <h2>Analyze an email</h2>
                <p>Paste the email content below to check its classification.</p>
              </div>
            </div>

            <div className="email-input-label-row">
              <label htmlFor="email-message-input">Email message</label>
              <span>{email.length.toLocaleString()} characters</span>
            </div>

            <div className="sample-email-actions">
              <span className="sample-email-label">Try a sample:</span>
              <button
                type="button"
                className="sample-email-btn sample-spam-btn"
                onClick={() => {
                  setEmail(
                    'Congratulations! You have won a free iPhone. Click this link immediately to claim your prize. Limited time offer. Claim your reward now!'
                  );
                  setResult(null);
                }}
                disabled={loading}
              >
                🚨 Spam Example
              </button>
              <button
                type="button"
                className="sample-email-btn sample-ham-btn"
                onClick={() => {
                  setEmail(
                    'Dear candidate, your interview has been scheduled for Friday at 11 AM. Please join the meeting using the link shared by the recruitment team. Regards, HR Department.'
                  );
                  setResult(null);
                }}
                disabled={loading}
              >
                ✓ Ham Example
              </button>
            </div>

            <textarea
              id="email-message-input"
              className="detection-email-input"
              placeholder="Paste the email subject and message content here..."
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (result) setResult(null);
              }}
              disabled={loading}
            />

            <div className="detection-input-footer">
              <span className="detection-helper-text">
                For best results, include the complete email message.
              </span>
              <button
                type="button"
                className="detection-clear-btn"
                onClick={() => {
                  setEmail('');
                  setResult(null);
                }}
                disabled={!email.trim() || loading}
              >
                Clear text
              </button>
            </div>

            <button
              className="detection-analyze-btn"
              onClick={analyzeEmail}
              disabled={loading || !email.trim()}
            >
              {loading ? (
                <>
                  <span className="detection-spinner" />
                  Analyzing message...
                </>
              ) : (
                <> <span>⌕</span> Analyze Email </>
              )}
            </button>
          </div>

          <aside className="detection-info-card">
            <span className="detection-info-icon">ⓘ</span>
            <div>
              <h3>How it works</h3>
              <p>
                SpamGuard AI cleans the submitted text, extracts word and
                character TF-IDF features, and classifies it using the trained
                Linear Support Vector Machine model.
              </p>
            </div>
          </aside>

          {result && (
            <div className={`detection-result-card ${
              result.error ? 'detection-error' : isSpam ? 'detection-spam' : 'detection-ham'
            }`}>
              {result.error ? (
                <>
                  <div className="detection-result-icon">!</div>
                  <div className="detection-result-content">
                    <span className="detection-result-label">ANALYSIS ERROR</span>
                    <h2>Unable to analyze email</h2>
                    <p>{result.error}</p>
                    <span className="detection-result-note">
                      Check that the Flask backend is running and try again.
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="detection-result-icon">{isSpam ? '!' : '✓'}</div>
                  <div className="detection-result-content">
                    <span className="detection-result-label">CLASSIFICATION RESULT</span>
                    <h2>{isSpam ? 'Spam email detected' : 'Legitimate email detected'}</h2>
                    <p>
                      Prediction: <strong>{result.prediction}</strong>
                    </p>
                    <span className="detection-result-note">
                      {result.message || 'Email analyzed successfully'} · Trained Linear SVM model
                    </span>
                  </div>
                  <div className="detection-result-actions">
                    <span className="detection-risk-badge">
                      {isSpam ? 'High risk' : 'Lower risk'}
                    </span>
                    <button
                      type="button"
                      className="copy-result-btn"
                      onClick={async () => {
                        const report = [
                          'SpamGuard AI - Email Analysis Report',
                          `Prediction: ${result.prediction}`,
                          `Risk level: ${isSpam ? 'High risk' : 'Lower risk'}`,
                          `Analyzed at: ${new Date().toLocaleString()}`,
                          '',
                          'Email message:',
                          email
                        ].join('\\n');

                        try {
                          await navigator.clipboard.writeText(report);
                          alert('Analysis report copied to clipboard.');
                        } catch (error) {
                          alert('Unable to copy. Please check your browser clipboard permissions.');
                        }
                      }}
                    >
                      📋 Copy Report
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {result && !result.error && (() => {
            const security = getEmailSecurityAnalysis(email, result.prediction);
            return (
              <div className="explainability-panel">
                <div className="explainability-heading">
                  <div>
                    <span className="detection-eyebrow">ADDITIONAL SECURITY CHECK</span>
                    <h2>Risk score & explanation</h2>
                    <p>Rule-based indicators to help review this message.</p>
                  </div>
                  <div className={`risk-score-circle risk-${security.level.toLowerCase()}`}>
                    <strong>{security.score}</strong>
                    <span>/ 100</span>
                  </div>
                </div>
                <div className="risk-score-track">
                  <div className={`risk-score-fill risk-fill-${security.level.toLowerCase()}`} style={{ width: `${security.score}%` }} />
                </div>
                <div className="risk-score-caption">
                  <strong>{security.level} heuristic risk</strong>
                  <span>Not an SVM confidence score</span>
                </div>
                <div className="explainability-findings">
                  {security.findings.map((finding, index) => (
                    <div className="explainability-finding" key={`${finding.title}-${index}`}>
                      <span className="finding-icon">{finding.points > 0 ? '⚠' : '✓'}</span>
                      <div>
                        <strong>{finding.title}</strong>
                        <p>{finding.detail}</p>
                      </div>
                      {finding.points > 0 && <span className="finding-points">+{finding.points}</span>}
                    </div>
                  ))}
                </div>
                <p className="explainability-disclaimer">
                  These are transparent pattern-based indicators, not a breakdown of the machine-learning model's internal decision. Always verify suspicious messages independently.
                </p>
              </div>
            );
          })()}
        </div>
      </section>
    );
  };

  // URL Threat Scanner Page
  const URLScannerPage = () => (
    <section className="page-section url-scanner-page">
      <div className="url-scanner-heading">
        <div>
          <span className="detection-eyebrow">LINK SECURITY CHECK</span>
          <h1>URL Threat Scanner</h1>
          <p>Check links for common suspicious URL patterns before opening them.</p>
        </div>
        <span className="url-scanner-status">● LOCAL CHECKS</span>
      </div>

      <div className="url-scanner-card">
        <div className="url-scanner-card-title">
          <span className="url-scanner-icon">🔗</span>
          <div>
            <h2>Scan a URL or email</h2>
            <p>Paste one or more links, or paste an email containing links.</p>
          </div>
        </div>
        <textarea
          className="url-scanner-input"
          value={urlInput}
          onChange={(event) => setUrlInput(event.target.value)}
          placeholder={'Example: https://example.com/login\nOr paste an email that contains a link...'}
          rows={5}
        />
        <div className="url-scanner-actions">
          <button className="url-scan-btn" onClick={scanUrlsFromEmail} disabled={!urlInput.trim()}>
            🔍 Scan URL(s)
          </button>
          <button className="url-clear-btn" onClick={() => { setUrlInput(''); setUrlScanResults([]); }}>
            Clear
          </button>
        </div>
      </div>

      {urlScanResults.length > 0 && (
        <div className="url-scan-results">
          <div className="url-results-heading">
            <h2>Scan results</h2>
            <span>{urlScanResults.length} link(s) checked</span>
          </div>
          {urlScanResults.map((item, index) => (
            <article className="url-result-card" key={`${item.input}-${index}`}>
              <div className="url-result-topline">
                <div className="url-result-host">
                  <strong>{item.host || 'Invalid URL'}</strong>
                  <span>{item.input}</span>
                </div>
                <div className={`url-result-score url-level-${item.level.toLowerCase()}`}>
                  <strong>{item.score}/100</strong>
                  <span>{item.level} risk</span>
                </div>
              </div>
              <div className="url-result-reasons">
                {item.reasons.map((reason, reasonIndex) => (
                  <p key={reasonIndex}><span>•</span> {reason}</p>
                ))}
              </div>
            </article>
          ))}
          <p className="url-scanner-disclaimer">
            Important: this scanner uses basic local heuristics only. It does not query threat-intelligence feeds, check website reputation, follow redirects, or guarantee that a URL is safe. Do not open an unknown link just because it receives a low score.
          </p>
        </div>
      )}
    </section>
  );

  // Analytics Page
  const AnalyticsPage = () => {
    const spamPercentage =
      stats.total > 0
        ? ((stats.spam / stats.total) * 100).toFixed(1)
        : '0.0';

    const hamPercentage =
      stats.total > 0
        ? ((stats.ham / stats.total) * 100).toFixed(1)
        : '0.0';

    return (
      <section className="page-section analytics-page">

        <div className="analytics-heading">
          <div>
            <h1>📈 Email Analytics</h1>
            <p>Visual analysis of email classification results.</p>
          </div>

          <span className="analytics-live">
            ● LIVE STATISTICS
          </span>
        </div>

        <div className="analytics-summary">

          <div className="analytics-stat-card">
            <span>Total Emails Analyzed</span>
            <h2>{stats.total.toLocaleString()}</h2>
            <small>All processed emails</small>
          </div>

          <div className="analytics-stat-card spam-stat">
            <span>Spam Detection Rate</span>
            <h2>{spamPercentage}%</h2>
            <small>{stats.spam.toLocaleString()} spam emails detected</small>
          </div>

          <div className="analytics-stat-card ham-stat">
            <span>Legitimate Email Rate</span>
            <h2>{hamPercentage}%</h2>
            <small>{stats.ham.toLocaleString()} legitimate emails detected</small>
          </div>

        </div>

        <Charts stats={stats} />

      </section>
    );
  };

  // Email History Page
  const HistoryPage = () => (
    <section className="history-section page-section">

      <div className="history-header">

        <div>
          <h1>📋 Email History</h1>
          <p>View all previously analyzed emails.</p>
        </div>

        {history.length > 0 && (
          <div className="history-actions">

            <button
              className="export-history-btn"
              onClick={exportHistory}
            >
              📥 Export CSV
            </button>

            <button
              className="clear-history-btn"
              onClick={clearHistory}
            >
              🗑️ Clear History
            </button>

          </div>
        )}

      </div>

      {history.length > 0 && (
        <div className="history-controls">

          <input
            type="text"
            placeholder="🔍 Search emails..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="history-search"
          />

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="history-filter"
          >
            <option value="All">All Emails</option>
            <option value="spam">Spam Only</option>
            <option value="ham">Ham Only</option>
          </select>

        </div>
      )}

      {history.length === 0 ? (

        <div className="empty-history">
          <h3>📭 No Email History Yet</h3>
          <p>Your analyzed emails will appear here.</p>
        </div>

      ) : filteredHistory.length === 0 ? (

        <div className="empty-history">
          <h3>🔍 No Matching Emails Found</h3>
          <p>Try another search keyword or filter.</p>
        </div>

      ) : (

        <div className="history-table-container">

          <table className="history-table">

            <thead>
              <tr>
                <th>S.No</th>
                <th>Email Message</th>
                <th>Prediction</th>
                <th>Date & Time</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredHistory.map((item, index) => (

                <tr key={item.id}>

                  <td>{index + 1}</td>

                  <td className="email-message">
                    {item.email}
                  </td>

                  <td>
                    <span
                      className={
                        item.prediction.toLowerCase() === 'spam'
                          ? 'spam-badge'
                          : 'ham-badge'
                      }
                    >
                      {item.prediction.toLowerCase() === 'spam'
                        ? '🚨 Spam'
                        : '✅ Ham'}
                    </span>
                  </td>

                  <td>{item.date}</td>

                  <td>
                    <div className="history-row-actions">
                      <button
                        className="view-history-btn"
                        onClick={() => setSelectedHistoryItem(item)}
                      >
                        👁️ View
                      </button>
                      <button
                        className="delete-email-btn"
                        onClick={() => deleteEmail(item.id)}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </section>
  );

  // Main Application
  return (
    <>
      {selectedHistoryItem && (
        <div
          className="history-detail-backdrop"
          onClick={() => setSelectedHistoryItem(null)}
        >
          <section
            className="history-detail-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="history-detail-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="history-detail-header">
              <div>
                <span className="history-detail-eyebrow">EMAIL RECORD</span>
                <h2 id="history-detail-title">Email Details</h2>
              </div>
              <button
                type="button"
                className="history-detail-close"
                onClick={() => setSelectedHistoryItem(null)}
                aria-label="Close email details"
              >
                ×
              </button>
            </div>

            <div className="history-detail-meta">
              <span className={
                selectedHistoryItem.prediction.toLowerCase() === 'spam'
                  ? 'spam-badge'
                  : 'ham-badge'
              }>
                {selectedHistoryItem.prediction.toLowerCase() === 'spam'
                  ? '🚨 Spam'
                  : '✅ Ham'}
              </span>
              <span>{selectedHistoryItem.date}</span>
            </div>

            <div className="history-detail-message">
              {selectedHistoryItem.email}
            </div>

            <div className="history-detail-footer">
              <button
                type="button"
                className="copy-history-btn"
                onClick={() => copyHistoryEmail(selectedHistoryItem.email)}
              >
                📋 Copy Email
              </button>
              <button
                type="button"
                className="history-detail-done"
                onClick={() => setSelectedHistoryItem(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}

      {profileEditorOpen && (
        <div className="profile-modal-backdrop" onClick={() => setProfileEditorOpen(false)}>
          <form
            className="profile-modal"
            onSubmit={saveProfile}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="profile-modal-header">
              <div>
                <span className="profile-modal-eyebrow">WORKSPACE PROFILE</span>
                <h2>Edit profile</h2>
                <p>Update the name and role shown in your sidebar.</p>
              </div>
              <button
                type="button"
                className="profile-modal-close"
                onClick={() => setProfileEditorOpen(false)}
                aria-label="Close profile editor"
              >×</button>
            </div>

            <label htmlFor="profile-name">Display name</label>
            <input
              id="profile-name"
              value={nameDraft}
              onChange={(event) => setNameDraft(event.target.value)}
              maxLength={40}
              autoFocus
              placeholder="Enter your name"
            />

            <label htmlFor="profile-role">Role</label>
            <input
              id="profile-role"
              value={roleDraft}
              onChange={(event) => setRoleDraft(event.target.value)}
              maxLength={40}
              placeholder="e.g. Project Admin"
            />

            <div className="profile-modal-actions">
              <button type="button" className="profile-cancel-btn" onClick={() => setProfileEditorOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="profile-save-btn">Save changes</button>
            </div>
          </form>
        </div>
      )}

    <div className="dashboard">

      <Sidebar />

      <main className="main-content">

        {activePage === 'dashboard' && <DashboardPage />}

        {activePage === 'detection' && DetectionPage()}

        {activePage === 'models' && <MLModels />}

        {activePage === 'analytics' && <AnalyticsPage />}

        {activePage === 'history' && <HistoryPage />}
        {activePage === 'urlscanner' && URLScannerPage()}

      </main>

    </div>
    </>
  );
}

export default App;