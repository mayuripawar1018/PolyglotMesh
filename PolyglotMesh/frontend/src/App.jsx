
import { useState, useEffect } from 'react';

import {
    Play,
    Terminal,
    Cpu,
    ShieldCheck,
    Clock3,
    RotateCcw,
    Sun,
    Moon,
    Download,
    Copy,
    FileDown
} from 'lucide-react';

const samples = {
    javascript: `// PolyglotMesh — GraalJS
const a = 10;
const b = 20;
console.log("Sum =", a + b);
console.log("Runtime ready!");
a + b;`,

    python: `# PolyglotMesh — GraalPy
numbers = [10, 20, 30, 40]
total = sum(numbers)
print("Numbers:", numbers)
print("Total:", total)
print("Average:", total / len(numbers))`,

    java: `// PolyglotMesh — Java 17
public class Main {
    public static void main(String[] args) {
        int a = 10;
        int b = 20;

        System.out.println("Sum = " + (a + b));
        System.out.println("Runtime ready!");
    }
}`
};

export default function App() {
    const [language, setLanguage] = useState('javascript');
    const [code, setCode] = useState(samples.javascript);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [backendStatus, setBackendStatus] = useState('Checking...');

    // Execution Analytics
    const [executions, setExecutions] = useState([]);

    const supportedLanguages = [
        { id: 'javascript', name: 'JavaScript', runtime: 'GraalJS' },
        { id: 'python', name: 'Python', runtime: 'GraalPy' },
        { id: 'java', name: 'Java', runtime: 'Java 17' }
    ];

    // Load saved theme
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem('polyglotmesh-theme') || 'dark';
    });

    // Save theme whenever it changes
    useEffect(() => {
        localStorage.setItem('polyglotmesh-theme', theme);
    }, [theme]);

    useEffect(() => {
        checkBackend();
    }, []);

    // Calculate Execution Analytics
    const totalExecutions = executions.length;

    const successfulExecutions = executions.filter(
        item => item.success
    ).length;

    const failedExecutions = executions.filter(
        item => !item.success
    ).length;

    const javascriptCount = executions.filter(
        item => item.language === 'javascript'
    ).length;

    const pythonCount = executions.filter(
        item => item.language === 'python'
    ).length;

    const javaCount = executions.filter(
        item => item.language === 'java'
    ).length;

    function toggleTheme() {
        setTheme(current => current === 'dark' ? 'light' : 'dark');
    }

    function changeLang(l) {
        setLanguage(l);
        setCode(samples[l]);
        setResult(null);
    }

    async function checkBackend() {
        try {
            const response = await fetch('/api/health');

            if (!response.ok) {
                throw new Error('Backend unavailable');
            }

            setBackendStatus('Connected');
        } catch (error) {
            setBackendStatus('Disconnected');
        }
    }

    async function run() {
        setLoading(true);
        setResult(null);

        try {
            const r = await fetch('/api/execute', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ language, code })
            });

            const data = await r.json();

            setResult(data);

            // Save execution details only once
            setExecutions(previous => [
                {
                    id: Date.now(),
                    language: language,
                    success: !data.error,
                    executionTimeMs: data.executionTimeMs ?? 0,
                    time: new Date().toLocaleString()
                },
                ...previous
            ].slice(0, 10));

        } catch (e) {
            setResult({
                output: '',
                error: 'Cannot connect to backend. Start Spring Boot on port 8080.',
                executionTimeMs: 0
            });

            setExecutions(previous => [
                {
                    id: Date.now(),
                    language: language,
                    success: false,
                    executionTimeMs: 0,
                    time: new Date().toLocaleString()
                },
                ...previous
            ].slice(0, 10));

        } finally {
            setLoading(false);
        }
    }

    function copyOutput() {
        const outputText = result?.output || result?.error || '';

        if (!outputText) {
            alert('No output available to copy!');
            return;
        }

        navigator.clipboard.writeText(outputText)
            .then(() => alert('Output copied successfully!'))
            .catch(() => alert('Unable to copy output.'));
    }

    function downloadOutput() {
        const outputText = result?.output || result?.error || '';

        if (!outputText) {
            alert('No output available to download!');
            return;
        }

        const blob = new Blob([outputText], {
            type: 'text/plain;charset=utf-8'
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'polyglotmesh-output.txt';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    }

    function clearExecutionHistory() {
        const confirmClear = window.confirm(
            'Are you sure you want to clear all execution history?'
        );

        if (confirmClear) {
            setExecutions([]);
        }
    }

    function exportExecutions() {
        if (executions.length === 0) {
            alert('No execution history available!');
            return;
        }

        const headers = [
            'Language',
            'Status',
            'Execution Time (ms)',
            'Time'
        ];

        const rows = executions.map(item => [
            item.language,
            item.success ? 'Successful' : 'Failed',
            item.executionTimeMs,
            item.time
        ]);

        const csvContent = [
            headers,
            ...rows
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csvContent], {
            type: 'text/csv;charset=utf-8;'
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'polyglotmesh-execution-history.csv';
        link.click();

        URL.revokeObjectURL(url);
    }

    return (
        <div className="shell" data-theme={theme}>
            <header>
                <div className="brand">
                    <div className="logo">
                        <Cpu />
                    </div>

                    <div>
                        <b>PolyglotMesh</b>
                        <small>RUNTIME SANDBOX · VERSION 1.0</small>
                    </div>
                </div>

                <div className="header-right">
                    <div className="ready">
                        <i />
                        Backend: {backendStatus}
                        <span>GraalVM Polyglot</span>
                    </div>

                    <button
                        className="theme-toggle"
                        onClick={toggleTheme}
                        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                    >
                        {theme === 'dark' ? (
                            <>
                                <Sun size={17} />
                                <span>Light Mode</span>
                            </>
                        ) : (
                            <>
                                <Moon size={17} />
                                <span>Dark Mode</span>
                            </>
                        )}
                    </button>
                </div>
            </header>

            <main>
                <section className="hero">
                    <small className="eyebrow">
                        MULTI-LANGUAGE EXECUTION ENVIRONMENT
                    </small>

                    <h1>
                        One runtime.
                        <br />
                        <em>Multiple languages.</em>
                    </h1>

                    <p>
                        Write, execute, and inspect code in a unified GraalVM-powered environment.
                    </p>

                    <div className="pills">
                        <span>◈ Polyglot Runtime</span>
                        <span><ShieldCheck size={14} /> Restricted Context</span>
                        <span><Clock3 size={14} /> Execution Metrics</span>
                    </div>
                </section>

                <section className="workspace">
                    <div className="panel">
                        <div className="bar">
                            <span className="file">
                                {language === 'javascript' ? 'JS' : language === 'python' ? 'PY' : 'JAVA'}
                                &nbsp;
                                {language === 'javascript' ? 'main.js' : language === 'python' ? 'main.py' : 'Main.java'}
                            </span>

                            <div className="language-info">
                                <span className="language-count">
                                    {supportedLanguages.length} Languages Available
                                </span>

                                <span className="selected-language">
                                    Selected: {
                                        supportedLanguages.find(lang => lang.id === language)?.name
                                    }
                                </span>

                                {code !== samples[language] && (
                                    <span className="modified-indicator">
                                        ● Modified
                                    </span>
                                )}
                            </div>

                            <div className="actions">
                                <select
                                    value={language}
                                    onChange={e => changeLang(e.target.value)}
                                >
                                    <option value="javascript">JavaScript (GraalJS)</option>
                                    <option value="python">Python (GraalPy)</option>
                                    <option value="java">Java (Java 17)</option>
                                </select>

                                <button
                                    className="run"
                                    onClick={run}
                                    disabled={loading}
                                >
                                    <Play size={14} fill="currentColor" />
                                    {loading ? 'Running…' : 'Run Code'}
                                </button>
                            </div>
                        </div>

                        <div className="editor">
                            <div className="nums">
                                {code.split('\n').map((_, i) => (
                                    <span key={i}>{i + 1}</span>
                                ))}
                            </div>

                            <textarea
                                value={code}
                                onChange={e => setCode(e.target.value)}
                                onKeyDown={e => {
                                    if (e.ctrlKey && e.key === 'Enter') {
                                        e.preventDefault();
                                        if (!loading) run();
                                    }
                                }}
                                spellCheck="false"
                                aria-label="Code editor"
                                placeholder="Write your code here..."
                            />

                            <div className="foot">
                                <span>UTF-8</span>
                                <span className="line-count-badge">
                                    {code.split('\n').length} Lines
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="panel">
                        <div className="bar">
                            <span className="outtitle">
                                <Terminal size={16} />
                                Console Output
                            </span>

                            <div className="actions">
                                <button
                                    className="clear"
                                    onClick={copyOutput}
                                >
                                    <Copy size={13} />
                                    Copy Output
                                </button>

                                <button
                                    className="clear"
                                    onClick={downloadOutput}
                                >
                                    <FileDown size={13} />
                                    Download
                                </button>
                            </div>

                            <button
                                className="clear"
                                onClick={() => setResult(null)}
                            >
                                <RotateCcw size={13} />
                                Clear
                            </button>
                        </div>

                        <div className="status-indicator">
                            {loading ? (
                                <span className="status running">● Running...</span>
                            ) : result ? (
                                result.error ? (
                                    <span className="status failed">● Failed</span>
                                ) : (
                                    <span className="status success">● Success</span>
                                )
                            ) : (
                                <span className="status waiting">● Waiting</span>
                            )}
                        </div>

                        <div className="console">
                            {!result ? (
                                <div className="empty">
                                    <Terminal size={25} />
                                    <b>Ready to execute</b>
                                    <p>No output yet. Run your code to see results here.</p>
                                    <span>›</span>
                                </div>
                            ) : (
                                <>
                                    {result.output && (
                                        <pre>{result.output}</pre>
                                    )}

                                    {result.error && (
                                        <pre className="error">{result.error}</pre>
                                    )}

                                    {!result.output && !result.error && (
                                        <p>Program finished with no output.</p>
                                    )}
                                </>
                            )}
                        </div>

                        {result && (
                            <div className="exec">
                                <span className={result.error ? 'fail' : 'pass'}>
                                    {result.error
                                        ? '● Execution failed'
                                        : '● Execution successful'}
                                </span>

                                <span className="execution-time-badge">
                                    <Clock3 size={13} />
                                    {result.executionTimeMs ?? 0} ms
                                </span>
                            </div>
                        )}
                    </div>
                </section>

                {/* Execution Analytics Dashboard */}
                <section className="analytics">
                    <div className="analytics-heading">
                        <div>
                            <small>PROJECT INSIGHTS</small>
                            <h2>Execution Analytics</h2>
                            <p>Monitor your code execution activity.</p>
                        </div>
                    </div>

                    {/* Statistics Cards */}
                    <div className="analytics-cards">
                        <div className="analytics-card">
                            <span>Total Executions</span>
                            <h2>{totalExecutions}</h2>
                            <small>All execution attempts</small>
                        </div>

                        <div className="analytics-card success-card">
                            <span>Successful</span>
                            <h2>{successfulExecutions}</h2>
                            <small>Completed successfully</small>
                        </div>

                        <div className="analytics-card failed-card">
                            <span>Failed</span>
                            <h2>{failedExecutions}</h2>
                            <small>Execution errors</small>
                        </div>
                    </div>

                    {/* Language Usage */}
                    <div className="language-analytics">
                        <h3>Language Usage</h3>

                        <div className="language-stat">
                            <span>JavaScript</span>
                            <b>{javascriptCount}</b>
                        </div>

                        <div className="language-stat">
                            <span>Python</span>
                            <b>{pythonCount}</b>
                        </div>

                        <div className="language-stat">
                            <span>Java</span>
                            <b>{javaCount}</b>
                        </div>
                    </div>

                    {/* Recent Execution History */}
                    <div className="recent-analytics">
                        <div className="recent-heading">
                            <h3>Recent Executions</h3>

                            <div className="actions">
                                <button onClick={clearExecutionHistory}>
                                    Clear History
                                </button>

                                <button
                                    onClick={exportExecutions}
                                    disabled={executions.length === 0}
                                    title={
                                        executions.length === 0
                                            ? 'No execution history available'
                                            : 'Download execution history as CSV'
                                    }
                                >
                                    <Download size={16} />
                                    Export CSV
                                </button>
                            </div>
                        </div>

                        {executions.length === 0 ? (
                            <p>No execution history available yet.</p>
                        ) : (
                            executions.map(item => (
                                <div className="history-item" key={item.id}>
                                    <div>
                                        <b>
                                            {item.language.toUpperCase()}
                                        </b>

                                        <small>{item.time}</small>
                                    </div>

                                    <span className={
                                        item.success ? 'pass' : 'fail'
                                    }>
                                        {item.success ? 'Successful' : 'Failed'}
                                    </span>

                                    <span>{item.executionTimeMs} ms</span>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                <aside>
                    <ShieldCheck size={16} />
                    <span>
                        Demo restrictions disable host access, filesystem I/O,
                        native access, threads, and environment variables.
                        Not a hardened production sandbox.
                    </span>
                </aside>

                <footer>
                    POLYGLOTMESH · Spring Boot + GraalVM Polyglot
                    <br />
                    © 2026 PolyglotMesh. All Rights Reserved.
                </footer>
            </main>
        </div>
    );
}
